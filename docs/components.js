import { EXAM_PREP_DATA } from './exam-prep.js';
import { SHORT_STORIES } from './stories.js';

export function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function speakGerman(text) {
  try {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'de-DE';
    utter.rate = 0.92;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const germanVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('de'));
    if (germanVoice) utter.voice = germanVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Gracefully ignore in browsers with restricted speech synthesis
  }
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

function stripLeadingArticle(word = '', article = null) {
  if (!article) return word;
  const prefix = `${article} `;
  return word.toLowerCase().startsWith(prefix.toLowerCase()) ? word.slice(prefix.length) : word;
}

export function renderDashboardView(state) {
  const { manifest, summary, user } = state;

  const heroHtml = !user
    ? `
      <section class="card hero-visual">
        <div>
          <span class="badge-soft">600 Bilingual Pages (100/Level) · GitHub Pages Ready</span>
          <h1>Learn German A1 to C2 Easily (English + German)</h1>
          <p class="muted" style="max-width:640px;margin:0 0 1rem;">
            100 structured pages per level (A1, A2, B1, B2, C1, C2) covering grammar, color-coded articles, German audio pronunciation, flashcards, and quizzes—built for every screen size.
          </p>
          <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
            <button class="btn btn-primary" data-action="open-sso">Sign In / Sign Up</button>
            <button class="btn btn-secondary" data-action="open-page" data-level="A1" data-page="1">Start A1 Page 1 →</button>
          </div>
        </div>
        <div class="hero-art-wrap">
          <img class="hero-art" src="./assets/hero-deutschweg.jpg" alt="Study desk overlooking Berlin landmarks with German greetings Hallo and Danke" loading="eager" />
        </div>
      </section>
    `
    : `
      <section class="card hero-visual">
        <div>
          <span class="badge-soft">Welcome, ${esc(user.name)}${user.phone ? ` · ${esc(user.phone)}` : ''}</span>
          <h1>Current Estimated Level: ${esc(summary.currentCefr)}</h1>
          <p class="muted" style="margin:0 0 1rem;">
            Next recommended page: <strong>${esc(summary.nextRecommended.level)} · Page ${summary.nextRecommended.pageNumber}/100</strong>
          </p>
          <div style="display:flex;gap:0.55rem;flex-wrap:wrap;align-items:center;">
            <label class="small muted" for="target-cefr-select">Target:</label>
            <select id="target-cefr-select" class="pill-btn">
              ${['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
                .map((lvl) => `<option value="${lvl}" ${summary.user.targetCefr === lvl ? 'selected' : ''}>${lvl}</option>`)
                .join('')}
            </select>
            <button class="btn btn-secondary btn-sm" data-action="open-placement">Level Finder</button>
            <button class="btn btn-primary" data-action="open-page" data-level="${esc(summary.nextRecommended.level)}" data-page="${summary.nextRecommended.pageNumber}">
              Continue Page ${summary.nextRecommended.pageNumber} →
            </button>
          </div>
        </div>
        <div class="hero-art-wrap">
          <img class="hero-art" src="./assets/hero-deutschweg.jpg" alt="Study desk overlooking Berlin landmarks with German greetings Hallo and Danke" loading="eager" />
        </div>
      </section>
    `;

  const statsHtml = `
    <section class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Estimated Level</div>
        <div class="stat-value">${esc(summary.currentCefr)}</div>
        <div class="small muted">Target: ${esc(summary.user?.targetCefr || 'B2')}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Pages Completed</div>
        <div class="stat-value">${summary.totals.pagesCompleted} / ${manifest.totalPages}</div>
        <div class="small muted">100 pages per level (${summary.overallPct}% overall)</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Vocabulary Mastered</div>
        <div class="stat-value">${summary.totals.vocabMastered} / ${manifest.totalVocab}</div>
        <div class="small muted">Color-coded der/die/das cards</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Quiz Avg &amp; Streak</div>
        <div class="stat-value">${summary.totals.overallQuizAvg}%</div>
        <div class="small muted">${user ? `${summary.user.xp} XP · ${summary.user.streakDays}d streak` : 'Sign in with SSO to save XP'}</div>
      </div>
    </section>
  `;

  const cefrCardsHtml = summary.levels
    .map((lvl) => {
      const statusLabel =
        lvl.status === 'mastered'
          ? 'Mastered'
          : lvl.status === 'in_progress'
            ? 'In Progress'
            : '100 Pages Ready';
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
              <span>Readiness: ${lvl.progressPct}%</span>
              <span>${lvl.pagesCompleted}/${lvl.totalPages} pages · ${lvl.vocabMastered}/${lvl.vocabTotal} words</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${lvl.progressPct}%;background:${esc(lvl.color)}"></div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.45rem;margin-top:0.8rem;">
              <span class="small muted">Quiz Avg: ${lvl.avgQuizPct}%</span>
              <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
                <button class="btn btn-secondary btn-sm" data-action="download-level-cheatsheet-pdf" data-level="${esc(lvl.code)}" title="Download ${esc(lvl.code)} Grammar Cheat Sheet PDF">
                  ⬇ Cheat Sheet
                </button>
                <button class="btn btn-secondary btn-sm" data-action="download-level-pdf" data-level="${esc(lvl.code)}" title="Download all 100 pages of ${esc(lvl.code)} as PDF">
                  ⬇ 100p PDF
                </button>
                <button class="btn btn-secondary btn-sm" data-action="open-stories-level" data-level="${esc(lvl.code)}" title="Read ${esc(lvl.code)} German Short Stories">
                  📚 Stories
                </button>
                <button class="btn btn-secondary btn-sm" data-action="open-exam-level" data-level="${esc(lvl.code)}" title="Practice ${esc(lvl.code)} telc / Goethe Exam Prep">
                  🎓 Exams
                </button>
                <button class="btn btn-secondary btn-sm" data-action="open-page" data-level="${esc(lvl.code)}" data-page="1">
                  Study ${esc(lvl.code)} →
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  return `
    ${heroHtml}
    ${statsHtml}
    <section class="card journey-banner">
      <img class="journey-art" src="./assets/cefr-journey.jpg" alt="German Alps, train, half-timbered house, and bilingual flashcards" loading="lazy" />
      <div>
        <span class="badge-soft">Guided Learning Journey</span>
        <h2 style="margin:0.3rem 0 0.25rem;">Your Step-by-Step Path from A1 to C2</h2>
        <p class="small muted" style="margin:0 0 0.75rem;">
          Switch smoothly between <strong>EN + DE Mode</strong> and <strong>DE Focus Mode</strong>, play calm study music from the audio bar below, and listen to any sentence spoken aloud in German.
        </p>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          ${!user ? '<button class="btn btn-secondary btn-sm" data-action="open-placement">Try 2-Min Level Finder</button>' : ''}
          <button class="btn btn-primary btn-sm" data-action="download-cheatsheet-pdf">⬇ Download Cheat Sheet (PDF)</button>
        </div>
      </div>
    </section>
    <section>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
        <h2 style="margin:0;">Learning Roadmap (A1 to C2 · 600 Pages)</h2>
      </div>
      <div class="cefr-grid">${cefrCardsHtml}</div>
    </section>

    <section class="card" style="margin-top:1.25rem;">
      <h3 style="margin-top:0;">Skill Breakdown</h3>
      <div class="stats-grid" style="margin-bottom:0;">
        <div>
          <div style="display:flex;justify-content:space-between;font-size:0.86rem;font-weight:600;">
            <span>Grammar &amp; Pages</span><span>${summary.skills.grammar}%</span>
          </div>
          <div class="progress-track" style="margin-top:0.4rem;">
            <div class="progress-fill" style="width:${summary.skills.grammar}%;background:#0f766e"></div>
          </div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;font-size:0.86rem;font-weight:600;">
            <span>Vocabulary Mastery</span><span>${summary.skills.vocabulary}%</span>
          </div>
          <div class="progress-track" style="margin-top:0.4rem;">
            <div class="progress-fill" style="width:${summary.skills.vocabulary}%;background:#0284c7"></div>
          </div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;font-size:0.86rem;font-weight:600;">
            <span>Quiz Accuracy</span><span>${summary.skills.comprehension}%</span>
          </div>
          <div class="progress-track" style="margin-top:0.4rem;">
            <div class="progress-fill" style="width:${summary.skills.comprehension}%;background:#7c3aed"></div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderLessonsView(state) {
  const { manifest, summary, selectedLevel, selectedPageNumber, levelData, studyMode, quizResult } = state;
  const levelMeta = manifest.levels.find((l) => l.code === selectedLevel);
  const completedPages = summary.completedPages || {};
  const vocabMastery = summary.vocabMastery || {};
  const bestQuizzes = summary.bestQuizzes || {};

  if (!levelData) {
    return `<div class="card loading-state">Loading ${esc(selectedLevel)} (100 pages)...</div>`;
  }

  const pageNum = Math.max(1, Math.min(levelData.pagesCount, Number(selectedPageNumber) || 1));
  const currentPage = levelData.pages[pageNum - 1];
  const currentUnit = currentPage.unit;
  const unitPages = levelData.pages.filter((p) => p.unit === currentUnit);

  const levelTabsHtml = manifest.levels
    .map((lvl) => {
      const lvlSummary = summary.levels.find((s) => s.code === lvl.code);
      return `
        <button class="level-tab ${lvl.code === selectedLevel ? 'active' : ''}" data-action="select-level" data-level="${esc(lvl.code)}">
          ${esc(lvl.code)} (${lvlSummary ? lvlSummary.pagesCompleted : 0}/100)
        </button>
      `;
    })
    .join('');

  const unitOptionsHtml = levelData.units
    .map(
      (u) => `
      <option value="${u.unit}" ${u.unit === currentUnit ? 'selected' : ''}>
        Unit ${u.unit} (P${u.startPage}–${u.endPage}): ${esc(u.titleEn)}
      </option>
    `
    )
    .join('');

  const pageChipsHtml = unitPages
    .map((p) => {
      const done = Boolean(completedPages[p.id]);
      return `
        <button class="page-chip ${p.pageNumber === pageNum ? 'active' : ''} ${done ? 'done' : ''}" data-action="select-page" data-page="${p.pageNumber}">
          P${p.pageNumber}
        </button>
      `;
    })
    .join('');

  const pageListHtml = unitPages
    .map((p) => {
      const done = Boolean(completedPages[p.id]);
      return `
        <button class="lesson-list-item ${p.pageNumber === pageNum ? 'active' : ''}" data-action="select-page" data-page="${p.pageNumber}">
          <div>
            <div style="font-weight:700;font-size:0.88rem;">Page ${p.pageNumber}: ${esc(p.titleEn)}</div>
            <div class="small muted">${esc(p.focusTag)} · ${p.estimatedMinutes} min</div>
          </div>
          <span>${done ? '✅' : '○'}</span>
        </button>
      `;
    })
    .join('');

  const rulesHtml = currentPage.grammarRules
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
              <button class="speak-btn" data-action="speak" data-text="${esc(ex.de)}" title="Listen in German">🔊</button>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `
    )
    .join('');

  const vocabHtml = currentPage.vocabulary
    .map((v) => {
      const mastery = vocabMastery[v.id] ?? 0;
      const masteryLabel = mastery >= 2 ? 'Mastered' : mastery === 1 ? 'Learning' : 'New';
      return `
        <div class="vocab-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
            <div>
              ${renderArticleBadge(v.article)}
              <strong style="font-size:1.03rem;">${esc(stripLeadingArticle(v.de, v.article))}</strong>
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

  const quizHtml = currentPage.quiz
    .map((q, idx) => {
      const fb = quizResult?.pageId === currentPage.id ? quizResult.breakdown[idx] : null;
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

  const isDone = Boolean(completedPages[currentPage.id]);
  const bestQuiz = bestQuizzes[currentPage.id];

  return `
    <div class="two-col">
      <aside class="card">
        <div class="stat-label" style="margin-bottom:0.45rem;">Levels (100 Pages Each)</div>
        <div class="level-tabs">${levelTabsHtml}</div>

        <label class="stat-label" for="unit-select" style="display:block;margin:0.6rem 0 0.3rem;">${esc(selectedLevel)} Units (10 Pages Each)</label>
        <select id="unit-select" class="unit-select">${unitOptionsHtml}</select>

        <form id="jump-page-form" class="jump-row">
          <label class="small muted" for="jump-page-input">Jump to page (1–100):</label>
          <input id="jump-page-input" class="jump-input" type="number" min="1" max="100" value="${pageNum}" />
          <button class="btn btn-secondary btn-sm" type="submit">Go</button>
        </form>

        <div class="stat-label" style="margin-bottom:0.4rem;">Unit ${currentUnit} Pages (${unitPages[0].pageNumber}–${unitPages[unitPages.length - 1].pageNumber})</div>
        <div class="page-chip-strip">${pageChipsHtml}</div>
        <div class="desktop-page-list">${pageListHtml}</div>
        <div style="margin-top:0.75rem;padding-top:0.75rem;border-top:1px solid var(--border);display:grid;gap:0.45rem;">
          <button class="btn btn-secondary btn-sm" style="width:100%;" data-action="download-level-cheatsheet-pdf" data-level="${esc(selectedLevel)}">
            ⬇ ${esc(selectedLevel)} Cheat Sheet PDF
          </button>
          <button class="btn btn-secondary btn-sm" style="width:100%;" data-action="download-level-pdf" data-level="${esc(selectedLevel)}">
            ⬇ Download ${esc(selectedLevel)} PDF (100 Pages)
          </button>
        </div>
      </aside>

      <section>
        <div class="page-nav-bar">
          <button class="btn btn-secondary btn-sm" data-action="select-page" data-page="${pageNum - 1}" ${pageNum <= 1 ? 'disabled' : ''}>
            ← Previous Page
          </button>
          <div>
            <strong>${esc(selectedLevel)} · Page ${pageNum} of ${levelData.pagesCount}</strong>
            <span class="small muted" style="margin-left:0.5rem;">(Unit ${currentUnit}/10)</span>
          </div>
          <button class="btn btn-secondary btn-sm" data-action="select-page" data-page="${pageNum + 1}" ${pageNum >= levelData.pagesCount ? 'disabled' : ''}>
            Next Page →
          </button>
        </div>

        <div class="card" style="margin-bottom:1rem;">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;align-items:flex-start;">
            <div>
              <span class="badge-soft">${esc(currentPage.level)} · Page ${pageNum}/100 · ${esc(currentPage.focusTag)}</span>
              <h2 style="margin:0.35rem 0 0.15rem;">${esc(currentPage.titleEn)}</h2>
              <div class="muted" style="font-weight:600;">${esc(currentPage.titleDe)}</div>
            </div>
            <div style="display:flex;gap:0.5rem;align-items:center;">
              ${typeof bestQuiz === 'number' ? `<span class="badge-soft">Best Quiz: ${bestQuiz}%</span>` : ''}
              <button class="btn ${isDone ? 'btn-secondary' : 'btn-primary'}" data-action="complete-page" data-page-id="${esc(currentPage.id)}">
                ${isDone ? '✓ Page Completed' : 'Mark Page Complete'}
              </button>
            </div>
          </div>
          <p style="margin:0.75rem 0 0.25rem;">${esc(currentPage.quickSummaryEn)}</p>
          <p class="small muted" style="margin:0;">${esc(currentPage.quickSummaryDe)}</p>
        </div>

        <div class="card" style="margin-bottom:1rem;">
          <h3 style="margin-top:0;">Grammar &amp; Usage (English + German)</h3>
          ${rulesHtml}
        </div>

        <div class="card" style="margin-bottom:1rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
            <h3 style="margin:0;">Focused Vocabulary</h3>
            <span class="small muted">Color guide: <span class="article-pill article-der">der</span> <span class="article-pill article-die">die</span> <span class="article-pill article-das">das</span></span>
          </div>
          <div class="vocab-grid">${vocabHtml}</div>
        </div>

        <form class="card" id="page-quiz-form" data-page-id="${esc(currentPage.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;">
            <h3 style="margin:0;">Page ${pageNum} Check Quiz</h3>
            ${
              quizResult?.pageId === currentPage.id
                ? `<span class="badge-soft">Score: ${quizResult.attempt.score}/${quizResult.attempt.total} (${quizResult.attempt.percentage}%)</span>`
                : ''
            }
          </div>
          ${quizHtml}
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.6rem;align-items:center;">
            <button type="submit" class="btn btn-primary">Check Answers &amp; Save Score</button>
            ${
              pageNum < levelData.pagesCount
                ? `<button type="button" class="btn btn-secondary" data-action="select-page" data-page="${pageNum + 1}">Continue to Page ${pageNum + 1} →</button>`
                : ''
            }
          </div>
        </form>
      </section>
    </div>
  `;
}

export function renderFlashcardsView(state) {
  const { manifest, summary, flashcardFilter, flashcardIndex, flashcardFlipped } = state;
  const vocabMap = summary.vocabMastery || {};

  let deck = manifest.vocabulary;
  if (flashcardFilter === 'REVIEW') {
    deck = deck.filter((v) => (vocabMap[v.id] ?? 0) < 2);
  } else if (flashcardFilter !== 'ALL') {
    deck = deck.filter((v) => v.level === flashcardFilter);
  }

  if (deck.length === 0) {
    return `
      <div class="card" style="text-align:center;padding:2.5rem;">
        <h2>All words in this filter are mastered!</h2>
        <p class="muted">Switch to another level or review all 600 words.</p>
        <button class="btn btn-primary" data-action="set-flashcard-filter" data-filter="ALL">Show All 600 Words</button>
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
          <h2 style="margin:0;">Quick Bilingual Flashcards (${manifest.totalVocab} Core Words)</h2>
          <p class="small muted" style="margin:0.2rem 0 0;">Click card to flip between German and English. Rate recall to update your mastery score.</p>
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
          <span class="badge-soft">${esc(card.level)} · Unit ${card.unit} · Card ${idx + 1} of ${deck.length}</span>
          <span class="small muted">Mastery: ${mastery}/3</span>
        </div>

        <div class="flashcard" data-action="flip-flashcard">
          ${
            !flashcardFlipped
              ? `
            <div class="small muted">GERMAN (Tap to reveal English)</div>
            <div style="margin-top:0.5rem;">${renderArticleBadge(card.article)}</div>
            <div class="flashcard-word">${esc(stripLeadingArticle(card.de, card.article))}</div>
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
  const { cheatsheet, levelCheatsheets, levels } = state.manifest;
  const activeTab = state.selectedCheatsheetLevel || 'ALL';
  const tabs = ['ALL', ...levels.map((l) => l.code)];
  const activeSheet = activeTab !== 'ALL' ? levelCheatsheets?.[activeTab] : null;

  const levelSheetHtml = activeSheet
    ? `
      <section class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.85rem;">
        <div>
          <span class="badge-soft">${esc(activeSheet.level)} Cheat Sheet</span>
          <h2 style="margin:0.25rem 0 0.15rem;">${esc(activeSheet.titleEn)}</h2>
          <div class="small muted" style="font-weight:600;">${esc(activeSheet.titleDe)}</div>
          <p class="small muted" style="margin:0.35rem 0 0;">${esc(activeSheet.summaryEn)}</p>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button class="btn btn-primary" data-action="download-level-cheatsheet-pdf" data-level="${esc(activeSheet.level)}">
            ⬇ Download ${esc(activeSheet.level)} Cheat Sheet (PDF)
          </button>
          <button class="btn btn-secondary btn-sm" data-action="download-level-pdf" data-level="${esc(activeSheet.level)}">
            ⬇ ${esc(activeSheet.level)} Full 100p PDF
          </button>
        </div>
      </section>

      ${activeSheet.sections
        .map(
          (sec) => `
        <section class="card">
          <h3 style="margin-top:0;">${esc(sec.heading)}</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Topic</th><th>Rule / Pattern</th><th>Example</th></tr>
              </thead>
              <tbody>
                ${sec.rows
                  .map(
                    (row) => `
                  <tr>
                    <td><strong>${esc(row[0])}</strong></td>
                    <td><code>${esc(row[1])}</code></td>
                    <td>${esc(row[2])}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>
      `
        )
        .join('')}

      <section class="card">
        <h3 style="margin-top:0;">${esc(activeSheet.level)} Quick Memory Tips</h3>
        <div style="display:grid;gap:0.5rem;">
          ${activeSheet.quickTips
            .map((t) => `<div class="tip-box" style="margin:0;">${esc(t)}</div>`)
            .join('')}
        </div>
      </section>
    `
    : '';

  return `
    <div style="display:grid;gap:1rem;">
      <section class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.85rem;background:linear-gradient(135deg,#ffffff 0%,#f0fdfa 100%);border-color:#99f6e4;">
        <div>
          <span class="badge-soft">Per-Level Cheat Sheets &amp; Offline PDFs</span>
          <h2 style="margin:0.25rem 0 0.2rem;">Grammar Cheat Sheets (A1 to C2)</h2>
          <p class="small muted" style="margin:0;">Pick any level below to view its tailored grammar cheat sheet or download it as a printable PDF.</p>
        </div>
        <button class="btn btn-primary" data-action="download-cheatsheet-pdf">⬇ Download Master Cheat Sheet (PDF)</button>
      </section>

      <section class="card">
        <div class="stat-label" style="margin-bottom:0.45rem;">Select Cheat Sheet View</div>
        <div class="level-tabs" style="margin-bottom:0.85rem;">
          ${tabs
            .map(
              (t) => `
            <button class="level-tab ${activeTab === t ? 'active' : ''}" data-action="select-cheatsheet-level" data-level="${esc(t)}">
              ${t === 'ALL' ? 'Master Overview (A1–C2)' : `${esc(t)} Cheat Sheet`}
            </button>
          `
            )
            .join('')}
        </div>

        <div class="stat-label" style="margin-bottom:0.4rem;">Quick Download Level Cheat Sheets (PDF)</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.9rem;">
          ${levels
            .map(
              (l) => `
            <button class="btn btn-secondary btn-sm" data-action="download-level-cheatsheet-pdf" data-level="${esc(l.code)}">
              ⬇ ${esc(l.code)} Cheat Sheet PDF
            </button>
          `
            )
            .join('')}
        </div>

        <div class="stat-label" style="margin-bottom:0.4rem;">Download Complete 100-Page Level Study Packs (PDF)</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          ${levels
            .map(
              (l) => `
            <button class="btn btn-secondary btn-sm" data-action="download-level-pdf" data-level="${esc(l.code)}">
              ⬇ ${esc(l.code)} (${esc(l.nameEn)}) 100p PDF
            </button>
          `
            )
            .join('')}
        </div>
      </section>

      ${
        activeSheet
          ? levelSheetHtml
          : `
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
      `
      }
    </div>
  `;
}

export function renderExamPrepView(state) {
  const {
    selectedExamLevel = 'A1',
    selectedExamMockIndex = 0,
    selectedExamTab = 'overview',
    studyMode,
    examQuizResult,
    examSprachResult,
    examListeningResult,
    examTranscriptVisible = false,
  } = state;
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const exam = EXAM_PREP_DATA[selectedExamLevel] || EXAM_PREP_DATA.A1;
  const mocks = exam.mocks || [];
  const safeMockIdx = Math.max(0, Math.min(mocks.length - 1, Number(selectedExamMockIndex) || 0));
  const mock = mocks[safeMockIdx] || mocks[0];

  const activeReading = examQuizResult && examQuizResult.mockId === mock.id ? examQuizResult : null;
  const activeSprach = examSprachResult && examSprachResult.mockId === mock.id ? examSprachResult : null;
  const activeListening = examListeningResult && examListeningResult.mockId === mock.id ? examListeningResult : null;

  const subTabs = [
    { id: 'overview', label: '1. Format & Timing' },
    { id: 'reading', label: '2. Lesen & Sprachbausteine' },
    { id: 'listening', label: '3. Hören Drill' },
    { id: 'writing', label: '4. Schreiben & Redemittel' },
    { id: 'speaking', label: '5. Sprechen & Tips' },
  ];

  let tabBody = '';

  if (selectedExamTab === 'overview') {
    tabBody = `
      <section class="card">
        <h2 style="margin-top:0;">Exam Structure &amp; Timing (${esc(exam.level)})</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Module</th><th>Duration</th><th>What Is Tested</th></tr>
            </thead>
            <tbody>
              ${exam.modules
                .map(
                  (m) => `
                <tr>
                  <td><strong>${esc(m.skill)}</strong></td>
                  <td><code>${esc(m.duration)}</code></td>
                  <td>${esc(m.task)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  } else if (selectedExamTab === 'reading') {
    tabBody = `
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem;flex-wrap:wrap;">
          <h2 style="margin:0;">${esc(mock.reading.title)}</h2>
          <button class="btn btn-secondary btn-sm" data-action="speak" data-text="${esc(mock.reading.passageDe)}">🔊 Listen to Passage</button>
        </div>
        <div class="example-row" style="margin-top:0.75rem;">
          <div style="white-space:pre-line;font-weight:500;">${esc(mock.reading.passageDe)}</div>
          ${renderEnText(mock.reading.passageEn, studyMode, 'div', 'muted small')}
        </div>

        <form id="exam-reading-form" data-level="${esc(exam.level)}" data-mock-id="${esc(mock.id)}" style="margin-top:0.9rem;">
          ${mock.reading.questions
            .map(
              (q, idx) => `
            <div class="quiz-question">
              <div style="font-weight:700;">${idx + 1}. ${esc(q.promptDe)}</div>
              ${renderEnText(q.promptEn, studyMode, 'div', 'small muted')}
              <div style="margin-top:0.4rem;">
                ${q.options
                  .map(
                    (opt, oIdx) => `
                  <label class="quiz-option">
                    <input type="radio" name="exam-q-${esc(q.id)}" value="${oIdx}" required />
                    <span>${esc(opt)}</span>
                  </label>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
            )
            .join('')}
          <div style="display:flex;gap:0.55rem;flex-wrap:wrap;align-items:center;">
            <button type="submit" class="btn btn-primary">Check Reading Answers</button>
            ${
              activeReading
                ? '<button type="button" class="btn btn-secondary" data-action="retake-exam-section" data-section="reading">↻ Retake Reading</button>'
                : ''
            }
          </div>
        </form>

        ${
          activeReading
            ? `
          <div class="tip-box" style="margin-top:0.9rem;">
            <strong>Lesen Score: ${activeReading.score} / ${activeReading.total} (${activeReading.percentage}%)</strong>
            <div style="margin-top:0.5rem;display:grid;gap:0.45rem;">
              ${activeReading.breakdown
                .map(
                  (b, i) => `
                <div class="small">
                  <strong>Q${i + 1}:</strong> ${b.correct ? '✅ Correct' : '❌ Incorrect'} — ${esc(b.expDe)}
                  <span class="muted">(${esc(b.expEn)})</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }
      </section>

      ${
        mock.sprachbausteine
          ? `
        <section class="card">
          <h2 style="margin-top:0;">${esc(mock.sprachbausteine.title)}</h2>
          <p class="small muted" style="margin-top:0;">Select the grammatically accurate word or connector for each gap (telc / Goethe style).</p>
          <form id="exam-sprach-form" data-level="${esc(exam.level)}" data-mock-id="${esc(mock.id)}">
            ${mock.sprachbausteine.items
              .map(
                (item, idx) => `
              <div class="quiz-question">
                <div style="font-weight:700;">${idx + 1}. ${esc(item.sentenceDe)}</div>
                <div style="margin-top:0.4rem;display:flex;gap:0.6rem;flex-wrap:wrap;">
                  ${item.options
                    .map(
                      (opt, oIdx) => `
                    <label class="quiz-option" style="margin:0;">
                      <input type="radio" name="exam-sb-${esc(item.id)}" value="${oIdx}" required />
                      <span>${esc(opt)}</span>
                    </label>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
              )
              .join('')}
            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;align-items:center;">
              <button type="submit" class="btn btn-primary">Check Sprachbausteine</button>
              ${
                activeSprach
                  ? '<button type="button" class="btn btn-secondary" data-action="retake-exam-section" data-section="sprach">↻ Retake Sprachbausteine</button>'
                  : ''
              }
            </div>
          </form>

          ${
            activeSprach
              ? `
            <div class="tip-box" style="margin-top:0.9rem;">
              <strong>Sprachbausteine Score: ${activeSprach.score} / ${activeSprach.total} (${activeSprach.percentage}%)</strong>
              <div style="margin-top:0.5rem;display:grid;gap:0.45rem;">
                ${activeSprach.breakdown
                  .map(
                    (b, i) => `
                  <div class="small">
                    <strong>Gap ${i + 1}:</strong> ${b.correct ? '✅ Correct' : '❌ Incorrect'} — ${esc(b.expDe)}
                    <span class="muted">(${esc(b.expEn)})</span>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
              : ''
          }
        </section>
      `
          : ''
      }
    `;
  } else if (selectedExamTab === 'listening') {
    const ls = mock.listening;
    tabBody = ls
      ? `
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem;flex-wrap:wrap;">
          <h2 style="margin:0;">${esc(ls.title)}</h2>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" data-action="speak" data-text="${esc(ls.scriptDe)}">🔊 Play Audio</button>
            <button class="btn btn-secondary btn-sm" data-action="toggle-exam-transcript">
              ${examTranscriptVisible ? 'Hide Transcript' : 'Show Transcript'}
            </button>
          </div>
        </div>
        <p class="small muted" style="margin:0.5rem 0 0;">Listen first without reading the transcript, just like in the real Goethe/telc exam.</p>

        ${
          examTranscriptVisible
            ? `
          <div class="example-row" style="margin-top:0.75rem;">
            <div style="font-weight:500;">${esc(ls.scriptDe)}</div>
            ${renderEnText(ls.scriptEn, studyMode, 'div', 'small muted')}
          </div>
        `
            : ''
        }

        <form id="exam-listening-form" data-level="${esc(exam.level)}" data-mock-id="${esc(mock.id)}" style="margin-top:0.9rem;">
          ${ls.questions
            .map(
              (q, idx) => `
            <div class="quiz-question">
              <div style="font-weight:700;">${idx + 1}. ${esc(q.promptDe)}</div>
              ${renderEnText(q.promptEn, studyMode, 'div', 'small muted')}
              <div style="margin-top:0.4rem;">
                ${q.options
                  .map(
                    (opt, oIdx) => `
                  <label class="quiz-option">
                    <input type="radio" name="exam-ls-${esc(q.id)}" value="${oIdx}" required />
                    <span>${esc(opt)}</span>
                  </label>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
            )
            .join('')}
          <div style="display:flex;gap:0.55rem;flex-wrap:wrap;align-items:center;">
            <button type="submit" class="btn btn-primary">Check Listening Answers</button>
            ${
              activeListening
                ? '<button type="button" class="btn btn-secondary" data-action="retake-exam-section" data-section="listening">↻ Retake Listening</button>'
                : ''
            }
          </div>
        </form>

        ${
          activeListening
            ? `
          <div class="tip-box" style="margin-top:0.9rem;">
            <strong>Hören Score: ${activeListening.score} / ${activeListening.total} (${activeListening.percentage}%)</strong>
            <div style="margin-top:0.5rem;display:grid;gap:0.45rem;">
              ${activeListening.breakdown
                .map(
                  (b, i) => `
                <div class="small">
                  <strong>Q${i + 1}:</strong> ${b.correct ? '✅ Correct' : '❌ Incorrect'} — ${esc(b.expDe)}
                  <span class="muted">(${esc(b.expEn)})</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }
      </section>
    `
      : '';
  } else if (selectedExamTab === 'writing') {
    const checklist = mock.writing.checklist || [];
    const minWords = mock.writing.minWords || 40;
    tabBody = `
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem;flex-wrap:wrap;">
          <h2 style="margin:0;">Schreiben (Writing) — Task, Practice &amp; Model</h2>
          <button class="btn btn-secondary btn-sm" data-action="speak" data-text="${esc(mock.writing.modelDe)}">🔊 Listen to Model</button>
        </div>
        <div class="tip-box" style="margin-top:0.75rem;">
          <strong>Task (Target ~${minWords} words):</strong> ${esc(mock.writing.promptDe)}
          ${renderEnText(mock.writing.promptEn, studyMode, 'div', 'small muted')}
        </div>

        <div style="margin-top:0.85rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.35rem;">
            <label class="small" for="exam-writing-draft" style="font-weight:700;">Your Practice Draft</label>
            <span id="exam-word-count" class="small muted">0 / ${minWords} words</span>
          </div>
          <textarea id="exam-writing-draft" class="writing-textarea" placeholder="Write your German response here..."></textarea>
        </div>

        ${
          checklist.length
            ? `
          <div style="margin-top:0.85rem;">
            <strong class="small">Self-Check Exam Rubric:</strong>
            <div style="display:grid;gap:0.35rem;margin-top:0.4rem;">
              ${checklist
                .map(
                  (item) => `
                <label class="quiz-option" style="margin:0;">
                  <input type="checkbox" />
                  <span class="small">${esc(item)}</span>
                </label>
              `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }

        <div class="example-row" style="margin-top:0.9rem;">
          <div style="font-weight:700;margin-bottom:0.25rem;">High-Scoring Model Answer:</div>
          <div style="white-space:pre-line;">${esc(mock.writing.modelDe)}</div>
          ${renderEnText(mock.writing.modelEn, studyMode, 'div', 'small muted')}
        </div>
        <div style="margin-top:0.75rem;">
          <strong>Key Redemittel (Memorize for the Exam):</strong>
          <ul style="margin:0.4rem 0 0;padding-left:1.25rem;">
            ${mock.writing.redemittel.map((r) => `<li class="small" style="margin-bottom:0.25rem;"><code>${esc(r)}</code></li>`).join('')}
          </ul>
        </div>
      </section>
    `;
  } else if (selectedExamTab === 'speaking') {
    tabBody = `
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem;flex-wrap:wrap;">
          <h2 style="margin:0;">Sprechen (Speaking) &amp; Top Exam Tips</h2>
          <button class="btn btn-secondary btn-sm" data-action="speak" data-text="${esc(mock.speaking.modelDe)}">🔊 Listen to Script</button>
        </div>
        <p class="small" style="margin:0.6rem 0 0.2rem;"><strong>Speaking Prompt:</strong> ${esc(mock.speaking.taskDe)}</p>
        ${renderEnText(mock.speaking.taskEn, studyMode, 'div', 'small muted')}
        <div class="example-row" style="margin-top:0.75rem;">
          <div style="font-weight:700;margin-bottom:0.25rem;">Sample Speaking Response:</div>
          <div>${esc(mock.speaking.modelDe)}</div>
          ${renderEnText(mock.speaking.modelEn, studyMode, 'div', 'small muted')}
        </div>
        <div class="tip-box" style="margin-top:0.75rem;">
          <strong>Examiner Tips for ${esc(exam.level)}:</strong>
          <ul style="margin:0.4rem 0 0;padding-left:1.25rem;">
            ${mock.speaking.tips.map((t) => `<li class="small" style="margin-bottom:0.25rem;">${esc(t)}</li>`).join('')}
          </ul>
        </div>
      </section>
    `;
  }

  return `
    <div style="display:grid;gap:1.1rem;">
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <div>
            <span class="badge-soft">Official Exam Training · Goethe · telc · ÖSD · TestDaF</span>
            <h1 style="margin:0.35rem 0 0;">German Exam Prep (${esc(exam.level)})</h1>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-action="retake-exam-mock">↻ Reattempt Full Mock</button>
        </div>
        <p class="muted" style="margin:0 0 0.9rem;">
          Practice authentic Lesen, Sprachbausteine, Hören, Schreiben, and Sprechen tasks tailored to clear Goethe-Zertifikat, telc Deutsch, ÖSD, and TestDaF/DSH exams.
        </p>
        <div class="level-tabs">
          ${levels
            .map(
              (lvl) => `
            <button class="level-tab ${selectedExamLevel === lvl ? 'active' : ''}" data-action="select-exam-level" data-level="${lvl}">
              ${lvl} Exam Prep
            </button>
          `
            )
            .join('')}
        </div>
        <div class="level-tabs" style="margin-bottom:0.85rem;">
          ${mocks
            .map(
              (m, idx) => `
            <button class="level-tab ${safeMockIdx === idx ? 'active' : ''}" data-action="select-exam-mock" data-mock-index="${idx}">
              ${esc(m.title)}
            </button>
          `
            )
            .join('')}
        </div>
        <div class="tip-box">
          <strong>Target Exams:</strong> ${exam.exams.map((e) => esc(e)).join(' · ')}<br />
          <strong>Passing Standard:</strong> ${esc(exam.passRule)}
        </div>
        <div class="exam-subtabs" role="tablist">
          ${subTabs
            .map(
              (t) => `
            <button class="exam-subtab ${selectedExamTab === t.id ? 'active' : ''}" data-action="select-exam-tab" data-tab="${t.id}">
              ${esc(t.label)}
            </button>
          `
            )
            .join('')}
        </div>
      </section>

      ${tabBody}
    </div>
  `;
}

export function renderStoriesView(state) {
  const {
    selectedStoryLevel = 'A1',
    selectedStoryIndex = 0,
    studyMode,
    storyQuizResult,
  } = state;
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const stories = SHORT_STORIES[selectedStoryLevel] || SHORT_STORIES.A1;
  const safeIdx = Math.max(0, Math.min(stories.length - 1, Number(selectedStoryIndex) || 0));
  const story = stories[safeIdx] || stories[0];
  const fullGermanText = story.paragraphs.map((p) => p.de).join(' ');
  const activeResult = storyQuizResult && storyQuizResult.storyId === story.id ? storyQuizResult : null;

  return `
    <div style="display:grid;gap:1.1rem;">
      <section class="card">
        <span class="badge-soft">Bilingual Reading · Kurzgeschichten (A1–C2)</span>
        <h1 style="margin:0.35rem 0;">German Short Stories (${esc(story.level)})</h1>
        <p class="muted" style="margin:0 0 0.9rem;">
          Build reading fluency and natural vocabulary with graded German stories, German audio playback, and comprehension checks. Switch to <strong>DE Focus</strong> in the top bar to test yourself without English.
        </p>

        <div class="level-tabs">
          ${levels
            .map(
              (lvl) => `
            <button class="level-tab ${selectedStoryLevel === lvl ? 'active' : ''}" data-action="select-story-level" data-level="${lvl}">
              ${lvl} Stories
            </button>
          `
            )
            .join('')}
        </div>

        <div class="level-tabs" style="margin-bottom:0;">
          ${stories
            .map(
              (st, idx) => `
            <button class="level-tab ${safeIdx === idx ? 'active' : ''}" data-action="select-story" data-story-index="${idx}">
              ${idx + 1}. ${esc(st.titleDe)}
            </button>
          `
            )
            .join('')}
        </div>
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.85rem;">
          <div>
            <span class="badge-soft">${esc(story.theme)} · ~${story.readingMinutes} min read</span>
            <h2 style="margin:0.35rem 0 0.15rem;">${esc(story.titleDe)}</h2>
            ${renderEnText(story.titleEn, studyMode, 'div', 'small muted')}
          </div>
          <button class="btn btn-primary btn-sm" data-action="speak" data-text="${esc(fullGermanText)}">🔊 Listen to Full Story</button>
        </div>

        <div style="display:grid;gap:0.75rem;">
          ${story.paragraphs
            .map(
              (p) => `
            <div class="example-row">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.6rem;">
                <div style="font-size:1rem;font-weight:500;">${esc(p.de)}</div>
                <button class="btn btn-secondary btn-sm" data-action="speak" data-text="${esc(p.de)}" title="Listen to paragraph">🔊</button>
              </div>
              ${renderEnText(p.en, studyMode, 'div', 'small muted')}
            </div>
          `
            )
            .join('')}
        </div>
      </section>

      <section class="card">
        <h2 style="margin-top:0;">Key Vocabulary &amp; Expressions</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>German</th><th>English</th><th>Grammar / Usage Note</th><th>Audio</th></tr>
            </thead>
            <tbody>
              ${story.keyVocab
                .map(
                  (v) => `
                <tr>
                  <td><strong>${esc(v.de)}</strong></td>
                  <td>${renderEnText(v.en, studyMode, 'span')}</td>
                  <td class="small muted">${esc(v.note)}</td>
                  <td><button class="btn btn-secondary btn-sm" data-action="speak" data-text="${esc(v.de)}">🔊</button></td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="card">
        <h2 style="margin-top:0;">Story Comprehension Check</h2>
        <form id="story-quiz-form" data-story-id="${esc(story.id)}">
          ${story.questions
            .map(
              (q, idx) => `
            <div class="quiz-question">
              <div style="font-weight:700;">${idx + 1}. ${esc(q.promptDe)}</div>
              ${renderEnText(q.promptEn, studyMode, 'div', 'small muted')}
              <div style="margin-top:0.4rem;">
                ${q.options
                  .map(
                    (opt, oIdx) => `
                  <label class="quiz-option">
                    <input type="radio" name="story-q-${esc(q.id)}" value="${oIdx}" required />
                    <span>${esc(opt)}</span>
                  </label>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
            )
            .join('')}
          <div style="display:flex;gap:0.55rem;flex-wrap:wrap;align-items:center;">
            <button type="submit" class="btn btn-primary">Check Story Answers</button>
            ${
              activeResult
                ? '<button type="button" class="btn btn-secondary" data-action="retake-story-quiz">↻ Retake Story Quiz</button>'
                : ''
            }
          </div>
        </form>

        ${
          activeResult
            ? `
          <div class="tip-box" style="margin-top:0.9rem;">
            <strong>Score: ${activeResult.score} / ${activeResult.total} (${activeResult.percentage}%)</strong>
            <div style="margin-top:0.5rem;display:grid;gap:0.45rem;">
              ${activeResult.breakdown
                .map(
                  (b, i) => `
                <div class="small">
                  <strong>Q${i + 1}:</strong> ${b.correct ? '✅ Correct' : '❌ Incorrect'} — ${esc(b.expDe)}
                  <span class="muted">(${esc(b.expEn)})</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }
      </section>
    </div>
  `;
}
