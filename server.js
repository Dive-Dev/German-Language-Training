const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

const { getConfig } = require('./src/config');
const { createDatabase } = require('./src/db');
const { createAuthManager } = require('./src/auth');
const { computeCefrSummary } = require('./src/cefr');
const {
  CEFR_LEVELS,
  ALL_LESSONS,
  QUICK_GRAMMAR_CHEATSHEET,
  PLACEMENT_QUESTIONS,
  getLessonById,
  getAllVocab,
} = require('./src/data');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

function readRawBody(req, maxBytes = 1024 * 64) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function readJsonBody(req) {
  const raw = await readRawBody(req);
  if (!raw) return {};
  return JSON.parse(raw);
}

function sendJson(res, statusCode, data, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

function createApp(overrides = {}) {
  const config = getConfig(overrides);
  const db = createDatabase(config.dbPath);
  const auth = createAuthManager(config, db);
  const publicDir = path.resolve(__dirname, 'docs');

  function serveStatic(pathname, res) {
    const safeRelPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const resolved = path.resolve(publicDir, safeRelPath);
    if (!resolved.startsWith(publicDir) || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
      const indexHtml = path.join(publicDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        fs.createReadStream(indexHtml).pipe(res);
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(resolved).pipe(res);
  }

  function getProgressForUser(user) {
    if (!user) return computeCefrSummary(null, [], [], []);
    return computeCefrSummary(
      user,
      db.getLessonProgress(user.id),
      db.getVocabMastery(user.id),
      db.getQuizAttempts(user.id)
    );
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', config.baseUrl);
      const { pathname, searchParams } = url;

      // Health check
      if (req.method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, { ok: true, lessons: ALL_LESSONS.length });
        return;
      }

      // Auth & SSO endpoints
      if (req.method === 'GET' && pathname === '/api/auth/providers') {
        sendJson(res, 200, { providers: auth.getAvailableProviders() });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/auth/me') {
        const user = auth.getSessionUser(req);
        if (!user) {
          sendJson(res, 200, { authenticated: false, user: null, progress: null });
          return;
        }
        sendJson(res, 200, {
          authenticated: true,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            provider: user.sso_provider,
            avatarUrl: user.avatar_url,
            targetCefr: user.target_cefr,
            studyMode: user.study_mode,
            xp: user.xp,
            streakDays: user.streak_days,
          },
          progress: getProgressForUser(user),
        });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/auth/logout') {
        sendJson(res, 200, { ok: true }, { 'Set-Cookie': auth.clearSessionCookie() });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/auth/signup') {
        try {
          const body = await readJsonBody(req);
          const user = db.signupLocalAccount({
            name: body.name,
            email: body.email,
            phone: body.phone,
            password: body.password,
            targetCefr: body.targetCefr,
          });
          sendJson(
            res,
            201,
            {
              ok: true,
              user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                provider: user.sso_provider,
                targetCefr: user.target_cefr,
              },
            },
            { 'Set-Cookie': auth.createSessionCookie(user.id) }
          );
        } catch (err) {
          sendJson(res, 400, { error: err.message || 'Signup failed.' });
        }
        return;
      }

      if (req.method === 'POST' && pathname === '/api/auth/login') {
        try {
          const body = await readJsonBody(req);
          const user = db.loginLocalAccount({
            email: body.email,
            password: body.password,
          });
          sendJson(
            res,
            200,
            {
              ok: true,
              user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                provider: user.sso_provider,
                targetCefr: user.target_cefr,
              },
            },
            { 'Set-Cookie': auth.createSessionCookie(user.id) }
          );
        } catch (err) {
          sendJson(res, 401, { error: err.message || 'Invalid credentials.' });
        }
        return;
      }

      if (req.method === 'POST' && pathname === '/api/auth/reset-password') {
        try {
          const body = await readJsonBody(req);
          const result = db.resetLocalPassword({
            email: body.email,
            newPassword: body.newPassword,
          });
          sendJson(res, 200, { ok: true, email: result.email });
        } catch (err) {
          sendJson(res, 400, { error: err.message || 'Password reset failed.' });
        }
        return;
      }

      if (req.method === 'POST' && pathname === '/api/auth/otp/send') {
        try {
          const body = await readJsonBody(req);
          const result = db.createOtpChallenge(body.phone);
          sendJson(res, 200, {
            ok: true,
            phone: result.phone,
            expiresInSeconds: result.expiresInSeconds,
            demoOtp: result.otp,
          });
        } catch (err) {
          sendJson(res, 400, { error: err.message || 'Could not send OTP.' });
        }
        return;
      }

      if (req.method === 'POST' && pathname === '/api/auth/otp/verify') {
        try {
          const body = await readJsonBody(req);
          const user = db.verifyOtpChallenge({
            phone: body.phone,
            otp: body.otp,
            name: body.name,
            email: body.email,
            targetCefr: body.targetCefr,
          });
          sendJson(
            res,
            200,
            {
              ok: true,
              user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                provider: user.sso_provider,
                targetCefr: user.target_cefr,
              },
            },
            { 'Set-Cookie': auth.createSessionCookie(user.id) }
          );
        } catch (err) {
          sendJson(res, 400, { error: err.message || 'OTP verification failed.' });
        }
        return;
      }

      if (req.method === 'GET' && pathname.startsWith('/auth/sso/')) {
        const providerId = pathname.slice('/auth/sso/'.length);
        auth.startSsoRedirect(providerId, res);
        return;
      }

      if (req.method === 'POST' && pathname === '/auth/sso/demo/authorize') {
        const body = await readRawBody(req);
        auth.handleDemoAuthorizePost(body, res);
        return;
      }

      if (req.method === 'GET' && pathname.startsWith('/auth/callback/')) {
        const providerId = pathname.slice('/auth/callback/'.length);
        await auth.handleSsoCallback(providerId, searchParams, req, res);
        return;
      }

      // Curriculum endpoints (readable so visitors can preview, personalized when signed in)
      if (req.method === 'GET' && pathname === '/api/curriculum') {
        const levelFilter = searchParams.get('level');
        const lessons = levelFilter
          ? ALL_LESSONS.filter((l) => l.level === levelFilter.toUpperCase())
          : ALL_LESSONS;
        sendJson(res, 200, {
          levels: CEFR_LEVELS,
          lessons,
          cheatsheet: QUICK_GRAMMAR_CHEATSHEET,
          placementQuestions: PLACEMENT_QUESTIONS,
          vocabulary: getAllVocab(),
        });
        return;
      }

      // Authenticated User & CEFR Tracking endpoints
      if (pathname.startsWith('/api/progress') || pathname === '/api/preferences' || pathname === '/api/placement') {
        const user = auth.getSessionUser(req);
        if (!user) {
          sendJson(res, 401, { error: 'Authentication required. Please sign in with SSO.' });
          return;
        }

        if (req.method === 'GET' && pathname === '/api/progress') {
          sendJson(res, 200, getProgressForUser(user));
          return;
        }

        if (req.method === 'PATCH' && pathname === '/api/preferences') {
          const body = await readJsonBody(req);
          const validCefr = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
          const targetCefr = validCefr.includes(body.targetCefr) ? body.targetCefr : undefined;
          const studyMode = ['bilingual', 'immersive'].includes(body.studyMode) ? body.studyMode : undefined;
          const updated = db.updatePreferences(user.id, { targetCefr, studyMode });
          sendJson(res, 200, getProgressForUser(updated));
          return;
        }

        if (req.method === 'POST' && pathname === '/api/progress/lesson') {
          const body = await readJsonBody(req);
          const lesson = getLessonById(body.lessonId);
          if (!lesson) {
            sendJson(res, 404, { error: 'Lesson not found' });
            return;
          }
          const alreadyDone = db.getLessonProgress(user.id).some((p) => p.lesson_id === lesson.id);
          db.saveLessonProgress(user.id, {
            lessonId: lesson.id,
            cefrLevel: lesson.level,
            status: 'completed',
            grammarDone: 1,
            vocabDone: 1,
          });
          const updatedUser = db.awardStudyXp(user.id, alreadyDone ? 5 : 25);
          sendJson(res, 200, getProgressForUser(updatedUser));
          return;
        }

        if (req.method === 'POST' && pathname === '/api/progress/vocab') {
          const body = await readJsonBody(req);
          const vocab = getAllVocab().find((v) => v.id === body.vocabId);
          if (!vocab) {
            sendJson(res, 404, { error: 'Vocabulary item not found' });
            return;
          }
          db.saveVocabMastery(user.id, {
            vocabId: vocab.id,
            cefrLevel: vocab.level,
            masteryScore: body.masteryScore,
          });
          const xpDelta = Number(body.masteryScore) >= 2 ? 5 : 2;
          const updatedUser = db.awardStudyXp(user.id, xpDelta);
          sendJson(res, 200, getProgressForUser(updatedUser));
          return;
        }

        if (req.method === 'POST' && pathname === '/api/progress/quiz') {
          const body = await readJsonBody(req);
          const lesson = getLessonById(body.lessonId);
          if (!lesson) {
            sendJson(res, 404, { error: 'Lesson not found' });
            return;
          }

          let score = 0;
          const answers = Array.isArray(body.answers) ? body.answers : [];
          const breakdown = lesson.quiz.map((q, idx) => {
            const selected = answers[idx];
            const isCorrect = selected === q.correctIndex;
            if (isCorrect) score += 1;
            return {
              questionId: q.id,
              selectedIndex: selected,
              correctIndex: q.correctIndex,
              isCorrect,
              explanationEn: q.explanationEn,
              explanationDe: q.explanationDe,
            };
          });

          const attempt = db.recordQuizAttempt(user.id, {
            lessonId: lesson.id,
            cefrLevel: lesson.level,
            score,
            total: lesson.quiz.length,
          });

          if (attempt.percentage >= 75) {
            db.saveLessonProgress(user.id, {
              lessonId: lesson.id,
              cefrLevel: lesson.level,
              status: 'completed',
              grammarDone: 1,
              vocabDone: 1,
            });
          }

          const updatedUser = db.awardStudyXp(user.id, score * 10 + 5);
          sendJson(res, 200, {
            attempt,
            breakdown,
            progress: getProgressForUser(updatedUser),
          });
          return;
        }

        if (req.method === 'POST' && pathname === '/api/placement') {
          const body = await readJsonBody(req);
          const answers = Array.isArray(body.answers) ? body.answers : [];
          let recommendedLevel = 'A1';
          let correctCount = 0;

          PLACEMENT_QUESTIONS.forEach((q, idx) => {
            if (answers[idx] === q.correctIndex) {
              correctCount += 1;
              recommendedLevel = q.level;
            }
          });

          const updatedUser = db.updatePreferences(user.id, { targetCefr: recommendedLevel });
          sendJson(res, 200, {
            recommendedLevel,
            correctCount,
            total: PLACEMENT_QUESTIONS.length,
            progress: getProgressForUser(updatedUser),
          });
          return;
        }
      }

      if (pathname.startsWith('/api/')) {
        sendJson(res, 404, { error: 'API endpoint not found' });
        return;
      }

      serveStatic(pathname, res);
    } catch (err) {
      console.error('Server error:', err);
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Internal server error' });
      }
    }
  });

  return { server, db, config, auth };
}

if (require.main === module) {
  const { server, config } = createApp();
  server.listen(config.port, () => {
    console.log(`DeutschWeg CEFR learning platform running at ${config.baseUrl}`);
  });
}

module.exports = { createApp };
