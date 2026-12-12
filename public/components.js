export function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function speakGerman(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'de-DE';
  utter.rate = 0.92;
  const voices = window.speechSynthesis.getVoices();
  const germanVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('de'));
  if (germanVoice) utter.voice = germanVoice;
  window.speechSynthesis.speak(utter);
}

function renderEnText(text, studyMode, tag = 'div', extraClass = '') {
  const blurClass = studyMode === 'immersive' ? 'en-blur' : '';
  const titleAttr = studyMode === 'immersive' ? ' title="Click or hover to reveal English"' : '';
  return `<${tag} class="en-revealable ${blurClass} ${extraClass}"${titleAttr}>${esc(text)}</${tag}>`;
}

function renderArticleBadge(article) {
  if (!article) return '';
  const cls = article === 'der' ? 'article-der' : article === 'die' ? 'article-die' : 'article-das';
  return `<span class="article-pill ${cls}">${esc(article)}</span>`;
}

export function renderDashboardView(state) {
  const { curriculum, progress, user } = state;
  const levels = progress?.levels || curriculum.levels.map((l) => ({
    ...l,
    totalLessons: curriculum.lessons.filter((x) => x.level === l.code).length,
    completedLessons: 0,
    totalVocab: curriculum.lessons.filter((x) => x.level === l.code).reduce((a, x) => a + x.vocabulary.length, 0),
    masteredVocab: 0,
    avgBestQuizPct: 0,
    progressPct: 0,
    status: 'not_started',
  }));

  const currentCefr = progress?.currentCefr || 'A1';
  const overallPct = progress?.overallPct || 0;
  const nextLessonId = progress?.nextRecommendedLessonId || 'a1-1';
  const nextLesson = curriculum.lessons.find((l) => l.id === nextLessonId) || curriculum.lessons[0];

  const heroHtml = !user
    ? `
      <section class="card hero-sso">
        <div>
          <span class="badge-soft">Bilingual German A1 → C2 • Simple SSO</span>
          <h1>Learn German Quickly with English + German Side-by-Side</h1>
          <p class="muted" style="max-width:660px;margin:0;">
            Master grammar patterns, color-coded articles (der/die/das), pronunciation audio, and flashcards across all 6 CEFR levels. Sign in with SSO to save and track your CEFR progress.
          </p>
        </div>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
          <button class="btn btn-primary" data-action="open-sso">Sign in with SSO</button>
          <button class="btn btn-secondary" data-action="open-lesson" data-lesson-id="a1-1">Start A1 Free Preview</button>
        </div>
      </section>
    `
    : `
      <section class="card hero-sso">
        <div>
          <span class="badge-soft">Welcome back, ${esc(user.name)} • SSO (${esc(user.provider)})</span>
          <h1>Current CEFR Level: ${esc(currentCefr)} — Keep Building Momentum!</h1>
          <p class="muted" style="margin:0;">
            Recommended next lesson: <strong>${esc(nextLesson.level)} · ${esc(nextLesson.titleEn)}</strong>
          </p>
        </div>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center;">
          <label class="small muted" for="target-cefr-select">Target CEFR:</label>
          <select id="target-cefr-select" class="pill-btn">
            ${['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
              .map((lvl) => `<option value="${lvl}" ${user.targetCefr === lvl ? 'selected' : ''}>${lvl}</option>`)
              .join('')}
          </select>
          <button class="btn btn-secondary btn-sm" data-action="open-placement">2-Min Level Finder</button>
          <button class="btn btn-primary" data-action="open-lesson" data-lesson-id="${esc(nextLesson.id)}">Continue Learning →</button>
        </div>
      </section>
    `;

  const statsHtml = `
    <section class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Estimated CEFR Level</div>
        <div class="stat-value">${esc(currentCefr)}</div>
        <div class="small muted">Target: ${esc(user?.targetCefr || 'B2')}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Overall A1–C2 Progress</div>
        <div class="stat-value">${overallPct}%</div>
        <div class="small muted">${progress?.totals?.lessonsCompleted || 0} / ${curriculum.lessons.length} lessons done</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Vocabulary Mastered</div>
        <div class="stat-value">${progress?.totals?.vocabMastered || 0}</div>
        <div class="small muted">of ${progress?.totals?.vocabTotal || curriculum.vocabulary.length} core words</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Quiz Accuracy &amp; XP</div>
        <div class="stat-value">${progress?.totals?.overallQuizAvg || 0}%</div>
        <div class="small muted">${user ? `${user.xp} XP · ${user.streakDays}d streak` : 'Sign in to track XP'}</div>
      </div>
    </section>
  `;

  const cefrCardsHtml = levels
    .map((lvl) => {
      const statusLabel =
        lvl.status === 'mastered'
          ? 'Mastered'
          : lvl.status === 'in_progress'
            ? 'In Progress'
            : 'Ready to Start';
      return `
        <article class="card cefr-card">
          <div>
            <div class="cefr-header">
              <div>
                <span class="cefr-badge" style="background:${esc(lvl.color)}">${esc(lvl.code)}</span>
                <span class="small muted" style="margin-left:0.4rem;">${esc(lvl.band)}</span>
              </div>
              <span class="badge-soft">${esc(statusLabel)}</span>
            </div>
            <h3 style="margin:0.65rem 0 0.15rem;">${esc(lvl.nameEn)} · <span class="muted">${esc(lvl.nameDe)}</span></h3>
            <p class="small muted" style="margin:0.25rem 0;">${esc(lvl.canDoEn)}</p>
            ${renderEnText(lvl.canDoDe, state.studyMode, 'p', 'small muted')}
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:600;margin-bottom:0.35rem;">
              <span>CEFR Readiness: ${lvl.progressPct}%</span>
              <span>${lvl.completedLessons}/${lvl.totalLessons} lessons · ${lvl.masteredVocab}/${lvl.totalVocab} words</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${lvl.progressPct}%;background:${esc(lvl.color)}"></div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.8rem;">
              <span class="small muted">Best Quiz Avg: ${lvl.avgBestQuizPct}%</span>
              <button class="btn btn-secondary btn-sm" data-action="open-level" data-level="${esc(lvl.code)}">
                Study ${esc(lvl.code)} →
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  const skills = progress?.skills || { grammar: 0, vocabulary: 0, comprehension: 0 };

  return `
    ${heroHtml}
    ${statsHtml}
    <section>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
        <h2 style="margin:0;">CEFR Learning Path (A1 to C2)</h2>
        ${!user ? '<button class="btn btn-secondary btn-sm" data-action="open-placement">Try 2-Min Level Finder</button>' : ''}
      </div>
      <div class="cefr-grid">${cefrCardsHtml}</div>
    </section>

    <section class="card" style="margin-top:1.25rem;">
      <h3 style="margin-top:0;">CEFR Skill Breakdown</h3>
      <div class="stats-grid" style="margin-bottom:0;">
        <div>
          <div style="display:flex;justify-content:space-between;font-size:0.86rem;font-weight:600;">
            <span>Grammar &amp; Structure</span><span>${skills.grammar}%</span>
          </div>
          <div class="progress-track" style="margin-top:0.4rem;">
            <div class="progress-fill" style="width:${skills.grammar}%;background:#0f766e"></div>
          </div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;font-size:0.86rem;font-weight:600;">
            <span>Vocabulary Mastery</span><span>${skills.vocabulary}%</span>
          </div>
          <div class="progress-track" style="margin-top:0.4rem;">
            <div class="progress-fill" style="width:${skills.vocabulary}%;background:#0284c7"></div>
          </div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;font-size:0.86rem;font-weight:600;">
            <span>Quiz Comprehension</span><span>${skills.comprehension}%</span>
          </div>
          <div class="progress-track" style="margin-top:0.4rem;">
            <div class="progress-fill" style="width:${skills.comprehension}%;background:#7c3aed"></div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderLessonsView(state) {
  const { curriculum, progress, selectedLevel, selectedLessonId, studyMode, quizResult } = state;
  const levelLessons = curriculum.lessons.filter((l) => l.level === selectedLevel);
  const currentLesson =
    levelLessons.find((l) => l.id === selectedLessonId) || levelLessons[0] || curriculum.lessons[0];

  const completedSet = new Set(progress?.completedLessonIds || []);
  const vocabMap = progress?.vocabMasteryMap || {};
  const bestQuiz = progress?.bestQuizByLesson?.[currentLesson.id];

  const levelTabsHtml = curriculum.levels
    .map(
      (lvl) => `
      <button class="level-tab ${lvl.code === selectedLevel ? 'active' : ''}" data-action="select-level" data-level="${esc(lvl.code)}">
        ${esc(lvl.code)}
      </button>
    `
    )
    .join('');

  const lessonListHtml = levelLessons
    .map((l) => {
      const done = completedSet.has(l.id);
      return `
        <button class="lesson-list-item ${l.id === currentLesson.id ? 'active' : ''}" data-action="select-lesson" data-lesson-id="${esc(l.id)}">
          <div>
            <div style="font-weight:700;font-size:0.93rem;">${esc(l.titleEn)}</div>
            <div class="small muted">${esc(l.titleDe)}</div>
            <div class="small muted" style="margin-top:0.2rem;">${esc(l.focusTag)} · ${l.estimatedMinutes} min</div>
          </div>
          <span>${done ? '✅' : '○'}</span>
        </button>
      `;
    })
    .join('');

  const rulesHtml = currentLesson.grammarRules
    .map(
      (rule) => `
      <div class="rule-box">
        <h3 style="margin:0 0 0.2rem;">${esc(rule.headingEn)}</h3>
        <div class="small muted" style="margin-bottom:0.55rem;">${esc(rule.headingDe)}</div>
        <p style="margin:0 0 0.45rem;">${esc(rule.explanationEn)}</p>
        ${renderEnText(rule.explanationDe, 'bilingual', 'p', 'small muted')}
        <div class="pattern-box">${esc(rule.pattern)}</div>
        <div class="tip-box"><strong>Quick Memory Tip:</strong> ${esc(rule.quickTip)}</div>
        <div>
          <strong class="small">Bilingual Examples:</strong>
          ${rule.examples
            .map(
              (ex) => `
            <div class="example-row">
              <div>
                <div style="font-weight:600;">${esc(ex.de)}</div>
                ${renderEnText(ex.en, studyMode, 'div', 'small muted')}
                <div class="small" style="color:var(--primary);margin-top:0.15rem;">${esc(ex.note)}</div>
              </div>
              <button class="speak-btn" data-action="speak" data-text="${esc(ex.de)}" title="Listen to German pronunciation">🔊</button>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `
    )
    .join('');

  const vocabHtml = currentLesson.vocabulary
    .map((v) => {
      const mastery = vocabMap[v.id] ?? 0;
      const masteryLabel = mastery >= 2 ? 'Mastered' : mastery === 1 ? 'Learning' : 'New';
      return `
        <div class="vocab-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
            <div>
              ${renderArticleBadge(v.article)}
              <strong style="font-size:1.05rem;">${esc(v.de)}</strong>
              ${v.plural ? `<div class="small muted">Plural: ${esc(v.plural)}</div>` : ''}
            </div>
            <button class="speak-btn" data-action="speak" data-text="${esc(v.de)}" title="Pronounce">🔊</button>
          </div>
          ${renderEnText(v.en, studyMode, 'div', 'small')}
          <div class="small muted" style="margin-top:0.25rem;">Say it: <code>${esc(v.pronunciationHint)}</code></div>
          <div style="margin-top:0.5rem;padding-top:0.45rem;border-top:1px dashed var(--border);font-size:0.85rem;">
            <div>${esc(v.exampleDe)}</div>
            ${renderEnText(v.exampleEn, studyMode, 'div', 'muted')}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.6rem;">
            <span class="badge-soft">${masteryLabel}</span>
            <button class="btn btn-secondary btn-sm" data-action="toggle-vocab-mastered" data-vocab-id="${esc(v.id)}" data-next-score="${mastery >= 2 ? 1 : 3}">
              ${mastery >= 2 ? '✓ Mastered' : 'Mark Mastered'}
            </button>
          </div>
        </div>
      `;
    })
    .join('');

  const quizHtml = currentLesson.quiz
    .map((q, idx) => {
      const fb = quizResult?.lessonId === currentLesson.id ? quizResult.breakdown[idx] : null;
      return `
        <div class="quiz-question">
          <div style="font-weight:700;">${idx + 1}. ${esc(q.promptEn)}</div>
          <div class="small muted" style="margin-bottom:0.4rem;">${esc(q.promptDe)}</div>
          ${q.options
            .map(
              (opt, optIdx) => `
            <label class="quiz-option">
              <input type="radio" name="quiz-${esc(q.id)}" value="${optIdx}" ${fb && fb.selectedIndex === optIdx ? 'checked' : ''} />
              <span>${esc(opt)}</span>
            </label>
          `
            )
            .join('')}
          ${
            fb
              ? `<div class="quiz-feedback ${fb.isCorrect ? 'ok' : 'bad'}">
                  <strong>${fb.isCorrect ? 'Correct!' : 'Not quite.'}</strong>
                  ${esc(fb.explanationEn)} <span class="muted">(${esc(fb.explanationDe)})</span>
                </div>`
              : ''
          }
        </div>
      `;
    })
    .join('');

  const isDone = completedSet.has(currentLesson.id);

  return `
    <div class="two-col">
      <aside class="card">
        <div class="stat-label" style="margin-bottom:0.45rem;">CEFR Level</div>
        <div class="level-tabs">${levelTabsHtml}</div>
        <div class="stat-label" style="margin:0.85rem 0 0.45rem;">${esc(selectedLevel)} Lessons</div>
        ${lessonListHtml}
      </aside>

      <section>
        <div class="card" style="margin-bottom:1rem;">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;align-items:flex-start;">
            <div>
              <span class="badge-soft">${esc(currentLesson.level)} · ${esc(currentLesson.focusTag)}</span>
              <h2 style="margin:0.35rem 0 0.15rem;">${esc(currentLesson.titleEn)}</h2>
              <div class="muted" style="font-weight:600;">${esc(currentLesson.titleDe)}</div>
            </div>
            <div style="display:flex;gap:0.5rem;align-items:center;">
              ${typeof bestQuiz === 'number' ? `<span class="badge-soft">Best Quiz: ${bestQuiz}%</span>` : ''}
              <button class="btn ${isDone ? 'btn-secondary' : 'btn-primary'}" data-action="complete-lesson" data-lesson-id="${esc(currentLesson.id)}">
                ${isDone ? '✓ Completed' : 'Mark Lesson Complete'}
              </button>
            </div>
          </div>
          <p style="margin:0.75rem 0 0.25rem;">${esc(currentLesson.quickSummaryEn)}</p>
          <p class="small muted" style="margin:0;">${esc(currentLesson.quickSummaryDe)}</p>
        </div>

        <div class="card" style="margin-bottom:1rem;">
          <h3 style="margin-top:0;">Grammar Guide (English + German)</h3>
          ${rulesHtml}
        </div>

        <div class="card" style="margin-bottom:1rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
            <h3 style="margin:0;">High-Frequency Vocabulary (${currentLesson.vocabulary.length} words)</h3>
            <span class="small muted">Color guide: <span class="article-pill article-der">der</span> <span class="article-pill article-die">die</span> <span class="article-pill article-das">das</span></span>
          </div>
          <div class="vocab-grid">${vocabHtml}</div>
        </div>

        <form class="card" id="lesson-quiz-form" data-lesson-id="${esc(currentLesson.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;">
            <h3 style="margin:0;">Quick CEFR Check Quiz</h3>
            ${
              quizResult?.lessonId === currentLesson.id
                ? `<span class="badge-soft">Score: ${quizResult.attempt.score}/${quizResult.attempt.total} (${quizResult.attempt.percentage}%)</span>`
                : ''
            }
          </div>
          ${quizHtml}
          <button type="submit" class="btn btn-primary">Check Answers &amp; Save CEFR Score</button>
        </form>
      </section>
    </div>
  `;
}

export function renderFlashcardsView(state) {
  const { curriculum, progress, flashcardFilter, flashcardIndex, flashcardFlipped } = state;
  const vocabMap = progress?.vocabMasteryMap || {};

  let deck = curriculum.vocabulary;
  if (flashcardFilter === 'REVIEW') {
    deck = deck.filter((v) => (vocabMap[v.id] ?? 0) < 2);
  } else if (flashcardFilter !== 'ALL') {
    deck = deck.filter((v) => v.level === flashcardFilter);
  }

  if (deck.length === 0) {
    return `
      <div class="card" style="text-align:center;padding:2.5rem;">
        <h2>All words in this filter are mastered!</h2>
        <p class="muted">Switch to another CEFR level or review all words.</p>
        <button class="btn btn-primary" data-action="set-flashcard-filter" data-filter="ALL">Show All Words</button>
      </div>
    `;
  }

  const idx = ((flashcardIndex % deck.length) + deck.length) % deck.length;
  const card = deck[idx];
  const mastery = vocabMap[card.id] ?? 0;

  const filters = ['ALL', 'REVIEW', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
        <div>
          <h2 style="margin:0;">Quick Bilingual Flashcards</h2>
          <p class="small muted" style="margin:0.2rem 0 0;">Click card to flip between German and English. Rate recall to update your CEFR score.</p>
        </div>
        <div class="level-tabs" style="margin:0;">
          ${filters
            .map(
              (f) => `
            <button class="level-tab ${flashcardFilter === f ? 'active' : ''}" data-action="set-flashcard-filter" data-filter="${f}">
              ${f === 'ALL' ? 'All (A1–C2)' : f === 'REVIEW' ? 'Needs Review' : f}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="flashcard-stage">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
          <span class="badge-soft">${esc(card.level)} · Card ${idx + 1} of ${deck.length}</span>
          <span class="small muted">Mastery: ${mastery}/3</span>
        </div>

        <div class="flashcard" data-action="flip-flashcard">
          ${
            !flashcardFlipped
              ? `
            <div class="small muted">GERMAN (Tap to reveal English)</div>
            <div style="margin-top:0.5rem;">${renderArticleBadge(card.article)}</div>
            <div class="flashcard-word">${esc(card.de)}</div>
            <div class="small muted">Pronunciation: <code>${esc(card.pronunciationHint)}</code></div>
            <button class="speak-btn" style="margin-top:0.85rem;" data-action="speak" data-text="${esc(card.de)}">🔊 Listen in German</button>
          `
              : `
            <div class="small muted">ENGLISH + CONTEXT</div>
            <div class="flashcard-word" style="color:var(--primary);">${esc(card.en)}</div>
            ${card.plural ? `<div class="small muted">Plural: ${esc(card.plural)}</div>` : ''}
            <div style="margin-top:0.85rem;padding:0.75rem;background:var(--surface-alt);border-radius:10px;width:100%;">
              <div style="font-weight:600;">${esc(card.exampleDe)}</div>
              <div class="small muted">${esc(card.exampleEn)}</div>
            </div>
            <button class="speak-btn" style="margin-top:0.75rem;" data-action="speak" data-text="${esc(card.exampleDe)}">🔊 Hear Example</button>
          `
          }
        </div>

        <div class="flashcard-actions">
          <button class="btn btn-secondary" data-action="prev-flashcard">← Prev</button>
          <button class="btn btn-secondary" data-action="rate-flashcard" data-vocab-id="${esc(card.id)}" data-score="1">Still Learning</button>
          <button class="btn btn-primary" data-action="rate-flashcard" data-vocab-id="${esc(card.id)}" data-score="3">Got It! ✓</button>
          <button class="btn btn-secondary" data-action="next-flashcard">Next →</button>
        </div>
      </div>
    </div>
  `;
}

export function renderCheatsheetView(state) {
  const { cheatsheet } = state.curriculum;

  return `
    <div style="display:grid;gap:1rem;">
      <section class="card">
        <h2 style="margin-top:0;">German Cases at a Glance (The 4 Cases)</h2>
        <p class="small muted">Memorize this single table to handle 90% of German articles across A1–C2.</p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Case</th>
                <th>Masculine (der)</th>
                <th>Feminine (die)</th>
                <th>Neuter (das)</th>
                <th>Plural (die)</th>
              </tr>
            </thead>
            <tbody>
              ${cheatsheet.cases
                .map(
                  (row) => `
                <tr>
                  <td><strong>${esc(row.caseName)}</strong></td>
                  <td><span class="article-pill article-der">${esc(row.masc)}</span></td>
                  <td><span class="article-pill article-die">${esc(row.fem)}</span></td>
                  <td><span class="article-pill article-das">${esc(row.neut)}</span></td>
                  <td>${esc(row.plural)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="card">
        <h2 style="margin-top:0;">Word Order Blueprints (Satzbau)</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Sentence Type</th><th>Formula</th></tr>
            </thead>
            <tbody>
              ${cheatsheet.wordOrder
                .map(
                  (w) => `
                <tr>
                  <td><strong>${esc(w.type)}</strong></td>
                  <td><code>${esc(w.formula)}</code></td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="card">
        <h2 style="margin-top:0;">Top English–German False Friends (Avoid These Traps!)</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>German Word</th><th>Common Wrong Guess</th><th>Actual Meaning</th></tr>
            </thead>
            <tbody>
              ${cheatsheet.falseFriends
                .map(
                  (f) => `
                <tr>
                  <td><strong>${esc(f.de)}</strong></td>
                  <td style="color:#b91c1c;"><s>${esc(f.wrongGuess)}</s></td>
                  <td style="color:#047857;"><strong>${esc(f.realMeaningEn)}</strong></td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;
}
