const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { createApp } = require('../server');
const { CEFR_LEVELS, ALL_LESSONS, PLACEMENT_QUESTIONS } = require('../src/data');

async function startTestServer() {
  const app = createApp({
    port: 0,
    dbPath: ':memory:',
    sessionSecret: 'test-secret-key-for-cefr-suite',
    enableDemoSso: true,
  });
  await new Promise((resolve) => app.server.listen(0, '127.0.0.1', resolve));
  const address = app.server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  return {
    baseUrl,
    async close() {
      app.db.close();
      await new Promise((resolve) => app.server.close(resolve));
    },
  };
}

function mergeCookies(existingCookieStr, setCookieHeaders = []) {
  const jar = new Map();
  for (const part of existingCookieStr.split(';').filter(Boolean)) {
    const idx = part.indexOf('=');
    if (idx !== -1) jar.set(part.slice(0, idx).trim(), part.slice(idx + 1).trim());
  }
  for (const header of setCookieHeaders) {
    const firstPart = header.split(';')[0];
    const idx = firstPart.indexOf('=');
    if (idx !== -1) {
      const k = firstPart.slice(0, idx).trim();
      const v = firstPart.slice(idx + 1).trim();
      if (v === '') jar.delete(k);
      else jar.set(k, v);
    }
  }
  return Array.from(jar.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

test('Static GitHub Pages bundle has >=100 pages for each CEFR level A1–C2 (600 total)', () => {
  const docsDir = path.resolve(__dirname, '..', 'docs');
  const dataDir = path.join(docsDir, 'data');

  assert.ok(fs.existsSync(path.join(docsDir, '.nojekyll')), '.nojekyll must exist for GitHub Pages');
  assert.ok(fs.existsSync(path.join(docsDir, '404.html')), '404.html fallback must exist');

  const manifest = JSON.parse(fs.readFileSync(path.join(dataDir, 'manifest.json'), 'utf8'));
  assert.equal(manifest.levels.length, 6);
  assert.ok(manifest.totalPages >= 600, `Expected >= 600 total pages, got ${manifest.totalPages}`);
  assert.ok(manifest.totalVocab >= 600, `Expected >= 600 unique vocabulary words, got ${manifest.totalVocab}`);

  const expectedCodes = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  for (const code of expectedCodes) {
    const levelJson = JSON.parse(fs.readFileSync(path.join(dataDir, `${code.toLowerCase()}.json`), 'utf8'));
    assert.ok(levelJson.pages.length >= 100, `Expected >= 100 pages for ${code}, got ${levelJson.pages.length}`);
    assert.equal(levelJson.units.length, 10, `Expected 10 units for ${code}`);

    for (let i = 0; i < levelJson.pages.length; i += 1) {
      const p = levelJson.pages[i];
      assert.equal(p.level, code);
      assert.equal(p.pageNumber, i + 1);
      assert.ok(p.titleEn && p.titleDe, `Missing bilingual title on ${p.id}`);
      assert.ok(p.grammarRules.length >= 1, `Missing grammar rules on ${p.id}`);
      assert.ok(p.vocabulary.length >= 3, `Missing vocabulary on ${p.id}`);
      for (const v of p.vocabulary) {
        assert.ok(v.exampleDe && !v.exampleDe.includes('undefined'), `Missing exampleDe on ${p.id}/${v.id}`);
        assert.ok(v.exampleEn && !v.exampleEn.includes('undefined'), `Missing exampleEn on ${p.id}/${v.id}`);
      }
      assert.ok(p.quiz.length >= 2, `Missing quiz questions on ${p.id}`);
      for (const q of p.quiz) {
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `Invalid correctIndex in ${q.id}`);
      }
    }
  }
});

test('Curriculum source covers all 6 CEFR levels (A1–C2) with valid grammar, vocab, and quizzes', () => {
  const expectedCodes = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  assert.deepEqual(
    CEFR_LEVELS.map((l) => l.code),
    expectedCodes
  );

  for (const code of expectedCodes) {
    const lessons = ALL_LESSONS.filter((l) => l.level === code);
    assert.ok(lessons.length >= 2, `Expected at least 2 core modules for ${code}`);
    for (const lesson of lessons) {
      assert.ok(lesson.titleEn && lesson.titleDe);
      for (const q of lesson.quiz) {
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
      }
    }
  }
});

test('SSO login flow, session protection, and CEFR progress tracking work end-to-end', async () => {
  const srv = await startTestServer();
  try {
    const unauthRes = await fetch(`${srv.baseUrl}/api/progress`);
    assert.equal(unauthRes.status, 401);

    const ssoPageRes = await fetch(`${srv.baseUrl}/auth/sso/demo`);
    assert.equal(ssoPageRes.status, 200);
    const ssoHtml = await ssoPageRes.text();
    const stateMatch = ssoHtml.match(/name="state"\s+value="([^"]+)"/);
    assert.ok(stateMatch);
    const state = stateMatch[1];
    let cookieJar = mergeCookies('', ssoPageRes.headers.getSetCookie());

    const authPostRes = await fetch(`${srv.baseUrl}/auth/sso/demo/authorize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Cookie: cookieJar,
      },
      body: new URLSearchParams({
        state,
        name: 'Test Learner',
        email: 'learner@deutschweg.test',
      }).toString(),
      redirect: 'manual',
    });
    assert.equal(authPostRes.status, 302);
    const callbackRes = await fetch(`${srv.baseUrl}${authPostRes.headers.get('location')}`, {
      headers: { Cookie: cookieJar },
      redirect: 'manual',
    });
    assert.equal(callbackRes.status, 302);
    cookieJar = mergeCookies(cookieJar, callbackRes.headers.getSetCookie());

    const meRes = await fetch(`${srv.baseUrl}/api/auth/me`, { headers: { Cookie: cookieJar } });
    const meData = await meRes.json();
    assert.equal(meData.authenticated, true);
    assert.equal(meData.user.email, 'learner@deutschweg.test');

    const placementRes = await fetch(`${srv.baseUrl}/api/placement`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieJar },
      body: JSON.stringify({
        answers: PLACEMENT_QUESTIONS.map((q, idx) => (idx <= 3 ? q.correctIndex : -1)),
      }),
    });
    assert.equal(placementRes.status, 200);
    const placementData = await placementRes.json();
    assert.equal(placementData.recommendedLevel, 'B2');

    // Simple Sign Up (with phone validation) & Log In flow
    const badPhoneSignup = await fetch(`${srv.baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Maya Lin',
        email: 'maya@example.org',
        phone: '123',
        password: 'securepass123',
      }),
    });
    assert.equal(badPhoneSignup.status, 400);

    const signupRes = await fetch(`${srv.baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Maya Lin',
        email: 'maya@example.org',
        phone: '+91 98765 43210',
        password: 'securepass123',
        targetCefr: 'C1',
      }),
    });
    assert.equal(signupRes.status, 201);
    let localJar = mergeCookies('', signupRes.headers.getSetCookie());

    const dupSignupRes = await fetch(`${srv.baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Maya Lin',
        email: 'maya@example.org',
        phone: '+91 98765 43210',
        password: 'securepass123',
      }),
    });
    assert.equal(dupSignupRes.status, 400);

    const badLoginRes = await fetch(`${srv.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'maya@example.org', password: 'wrong' }),
    });
    assert.equal(badLoginRes.status, 401);

    const goodLoginRes = await fetch(`${srv.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'maya@example.org', password: 'securepass123' }),
    });
    assert.equal(goodLoginRes.status, 200);
    localJar = mergeCookies('', goodLoginRes.headers.getSetCookie());

    const localMeRes = await fetch(`${srv.baseUrl}/api/auth/me`, { headers: { Cookie: localJar } });
    const localMe = await localMeRes.json();
    assert.equal(localMe.authenticated, true);
    assert.equal(localMe.user.email, 'maya@example.org');
    assert.equal(localMe.user.targetCefr, 'C1');

    // Simple signup without phone/OTP and password reset flow
    const simpleSignupRes = await fetch(`${srv.baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jonas Weber',
        email: 'jonas@example.org',
        password: 'initialpass1',
        targetCefr: 'B1',
      }),
    });
    assert.equal(simpleSignupRes.status, 201);

    const unknownResetRes = await fetch(`${srv.baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'missing@example.org', newPassword: 'newpassword1' }),
    });
    assert.equal(unknownResetRes.status, 400);

    const shortResetRes = await fetch(`${srv.baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'jonas@example.org', newPassword: '123' }),
    });
    assert.equal(shortResetRes.status, 400);

    const goodResetRes = await fetch(`${srv.baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'jonas@example.org', newPassword: 'newpassword1' }),
    });
    assert.equal(goodResetRes.status, 200);

    const oldPassLoginRes = await fetch(`${srv.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'jonas@example.org', password: 'initialpass1' }),
    });
    assert.equal(oldPassLoginRes.status, 401);

    const newPassLoginRes = await fetch(`${srv.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'jonas@example.org', password: 'newpassword1' }),
    });
    assert.equal(newPassLoginRes.status, 200);

    // Phone OTP validation, send, wrong OTP rejection, and valid OTP verification
    const badOtpSend = await fetch(`${srv.baseUrl}/api/auth/otp/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: 'abc' }),
    });
    assert.equal(badOtpSend.status, 400);

    const otpSend = await fetch(`${srv.baseUrl}/api/auth/otp/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '+49 170 1234567' }),
    });
    assert.equal(otpSend.status, 200);
    const otpData = await otpSend.json();
    assert.match(otpData.demoOtp, /^\d{6}$/);

    const badOtpVerify = await fetch(`${srv.baseUrl}/api/auth/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '+491701234567', otp: '000000' }),
    });
    assert.equal(badOtpVerify.status, 400);

    const goodOtpVerify = await fetch(`${srv.baseUrl}/api/auth/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: '+491701234567',
        otp: otpData.demoOtp,
        name: 'Lukas Meyer',
        targetCefr: 'B1',
      }),
    });
    assert.equal(goodOtpVerify.status, 200);
    const otpVerifyJson = await goodOtpVerify.json();
    assert.equal(otpVerifyJson.user.phone, '+491701234567');
    assert.equal(otpVerifyJson.user.name, 'Lukas Meyer');
  } finally {
    await srv.close();
  }
});

test('Static GitHub Pages frontend and level JSON chunks are served cleanly', async () => {
  const srv = await startTestServer();
  try {
    const htmlRes = await fetch(`${srv.baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.ok(html.includes('DeutschWeg'));
    assert.ok(html.includes('600'));

    const manifestRes = await fetch(`${srv.baseUrl}/data/manifest.json`);
    assert.equal(manifestRes.status, 200);
    const manifest = await manifestRes.json();
    assert.equal(manifest.totalPages, 600);

    const c2Res = await fetch(`${srv.baseUrl}/data/c2.json`);
    assert.equal(c2Res.status, 200);
    const c2 = await c2Res.json();
    assert.equal(c2.pages.length, 100);

    const jsRes = await fetch(`${srv.baseUrl}/app.js`);
    assert.equal(jsRes.status, 200);
    assert.ok(jsRes.headers.get('content-type').includes('javascript'));

    const musicRes = await fetch(`${srv.baseUrl}/music-player.js`);
    assert.equal(musicRes.status, 200);
    assert.ok(musicRes.headers.get('content-type').includes('javascript'));

    const pdfModRes = await fetch(`${srv.baseUrl}/pdf-export.js`);
    assert.equal(pdfModRes.status, 200);
    assert.ok(pdfModRes.headers.get('content-type').includes('javascript'));

    const heroImgRes = await fetch(`${srv.baseUrl}/assets/hero-deutschweg.jpg`);
    assert.equal(heroImgRes.status, 200);
    assert.equal(heroImgRes.headers.get('content-type'), 'image/jpeg');

    const journeyImgRes = await fetch(`${srv.baseUrl}/assets/cefr-journey.jpg`);
    assert.equal(journeyImgRes.status, 200);
    assert.equal(journeyImgRes.headers.get('content-type'), 'image/jpeg');
  } finally {
    await srv.close();
  }
});

test('PDF exporter generates valid multi-page PDFs for Cheat Sheet and 100-page CEFR levels', async () => {
  const {
    generateCheatsheetPdfBytes,
    generateLevelCheatsheetPdfBytes,
    generateLevelPdfBytes,
  } = await import('../docs/pdf-export.js');
  const dataDir = path.resolve(__dirname, '..', 'docs', 'data');
  const manifest = JSON.parse(fs.readFileSync(path.join(dataDir, 'manifest.json'), 'utf8'));

  const cheatBytes = generateCheatsheetPdfBytes(manifest);
  assert.ok(cheatBytes instanceof Uint8Array);
  const cheatText = Buffer.from(cheatBytes).toString('latin1');
  assert.ok(cheatText.startsWith('%PDF-1.4\n'), 'Cheat sheet PDF must start with %PDF-1.4');
  assert.ok(cheatText.endsWith('%%EOF\n'), 'Cheat sheet PDF must end with %%EOF');
  assert.ok(cheatText.includes('/Encoding /WinAnsiEncoding'));
  assert.ok(cheatText.includes('/Count 1 >>'), 'Master cheat sheet PDF should be 1 concise page');

  for (const code of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
    const lvlCheatBytes = generateLevelCheatsheetPdfBytes(manifest, code);
    const lvlCheatText = Buffer.from(lvlCheatBytes).toString('latin1');
    assert.ok(lvlCheatText.startsWith('%PDF-1.4\n'), `${code} cheat sheet PDF must start with %PDF-1.4`);
    assert.ok(lvlCheatText.endsWith('%%EOF\n'), `${code} cheat sheet PDF must end with %%EOF`);
    assert.ok(lvlCheatText.includes('/Count 1 >>'), `${code} cheat sheet PDF should be 1 concise page`);
    assert.ok(lvlCheatText.includes(`${code} `), `${code} cheat sheet PDF must reference ${code}`);

    const levelData = JSON.parse(fs.readFileSync(path.join(dataDir, `${code.toLowerCase()}.json`), 'utf8'));
    const levelBytes = generateLevelPdfBytes(levelData);
    const levelText = Buffer.from(levelBytes).toString('latin1');
    assert.ok(levelText.startsWith('%PDF-1.4\n'), `${code} PDF must start with %PDF-1.4`);
    assert.ok(levelText.endsWith('%%EOF\n'), `${code} PDF must end with %%EOF`);
    assert.ok(levelText.includes('Page 1 of 100:'), `${code} PDF must include Page 1 of 100`);
    assert.ok(levelText.includes('Page 100 of 100:'), `${code} PDF must include Page 100 of 100`);
    assert.ok(!levelText.includes('[Answer:'), `${code} PDF must NOT put answers inline on lesson pages`);
    assert.ok(levelText.includes(`${code} Answer Key`), `${code} PDF must include Answer Key at end`);
  }
});

test('Exam Prep covers all 6 CEFR levels (A1–C2) with multiple mocks for telc, Goethe, ÖSD, and TestDaF', async () => {
  const { EXAM_PREP_DATA } = await import('../docs/exam-prep.js');
  for (const code of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
    const entry = EXAM_PREP_DATA[code];
    assert.ok(entry, `Missing exam prep for ${code}`);
    assert.ok(entry.exams.length >= 2);
    assert.equal(entry.modules.length, 4);
    assert.ok(Array.isArray(entry.mocks) && entry.mocks.length >= 2, `${code} must have at least 2 mocks`);
    for (const mock of entry.mocks) {
      assert.ok(mock.reading.passageDe.length > 50);
      assert.ok(mock.reading.questions.length >= 5, `${mock.id} needs >= 5 reading questions`);
      assert.ok(mock.sprachbausteine.items.length >= 6, `${mock.id} needs >= 6 sprachbausteine items`);
      assert.ok(mock.listening.scriptDe.length > 50);
      assert.ok(mock.listening.questions.length >= 4, `${mock.id} needs >= 4 listening questions`);
      assert.ok(mock.writing.modelDe.length > 50);
      assert.ok(mock.writing.checklist.length >= 3);
      assert.ok(mock.writing.redemittel.length >= 2);
      assert.ok(mock.speaking.modelDe.length > 30);
      assert.ok(mock.speaking.tips.length >= 1);
    }
  }
});

test('Short Stories cover all 6 CEFR levels (A1–C2) with bilingual paragraphs, vocab, and quizzes', async () => {
  const { SHORT_STORIES } = await import('../docs/stories.js');
  for (const code of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
    const stories = SHORT_STORIES[code];
    assert.ok(Array.isArray(stories) && stories.length >= 3, `${code} must have at least 3 stories`);
    for (const story of stories) {
      assert.ok(story.titleDe.length > 3 && story.titleEn.length > 3);
      assert.ok(story.paragraphs.length >= 2);
      assert.ok(story.keyVocab.length >= 3);
      assert.ok(story.questions.length >= 3);
    }
  }
});
