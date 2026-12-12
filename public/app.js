import {
  esc,
  speakGerman,
  renderDashboardView,
  renderLessonsView,
  renderFlashcardsView,
  renderCheatsheetView,
} from './components.js';

const state = {
  view: 'dashboard',
  user: null,
  progress: null,
  providers: [],
  curriculum: null,
  selectedLevel: 'A1',
  selectedLessonId: 'a1-1',
  studyMode: 'bilingual',
  flashcardFilter: 'ALL',
  flashcardIndex: 0,
  flashcardFlipped: false,
  quizResult: null,
};

async function api(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

function showAlert(msg) {
  const banner = document.getElementById('alert-banner');
  banner.innerHTML = `<span>${esc(msg)}</span><button class="icon-btn" id="dismiss-alert">✕</button>`;
  banner.classList.remove('hidden');
  document.getElementById('dismiss-alert').onclick = () => banner.classList.add('hidden');
}

function openSsoModal() {
  const listEl = document.getElementById('sso-providers-list');
  listEl.innerHTML = state.providers
    .map((p) => {
      if (p.enabled) {
        return `
          <a class="sso-provider-btn" href="${esc(p.loginUrl)}">
            <span>Sign in with ${esc(p.name)}</span>
            <span class="badge-soft">SSO Ready →</span>
          </a>
        `;
      }
      return `
        <div class="sso-provider-btn disabled" title="Configure ${esc(p.id.toUpperCase())} credentials in .env to enable">
          <span>${esc(p.name)} SSO</span>
          <span class="small muted">Add keys in .env</span>
        </div>
      `;
    })
    .join('');
  document.getElementById('sso-modal').classList.remove('hidden');
}

function closeSsoModal() {
  document.getElementById('sso-modal').classList.add('hidden');
}

function openPlacementModal() {
  const body = document.getElementById('placement-body');
  const qs = state.curriculum.placementQuestions || [];
  body.innerHTML = `
    <p class="small muted">Answer these 6 quick A1–C2 questions to set your recommended starting CEFR target.</p>
    <form id="placement-form">
      ${qs
        .map(
          (q, idx) => `
        <div class="quiz-question">
          <div style="font-weight:700;">${idx + 1}. ${esc(q.promptEn)}</div>
          ${q.options
            .map(
              (opt, oIdx) => `
            <label class="quiz-option">
              <input type="radio" name="pq-${idx}" value="${oIdx}" required />
              <span>${esc(opt)}</span>
            </label>
          `
            )
            .join('')}
        </div>
      `
        )
        .join('')}
      <button type="submit" class="btn btn-primary">Find My CEFR Level</button>
    </form>
  `;
  document.getElementById('placement-modal').classList.remove('hidden');

  document.getElementById('placement-form').onsubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const answers = qs.map((_, idx) => Number(formData.get(`pq-${idx}`)));

    if (!state.user) {
      let rec = 'A1';
      let hits = 0;
      qs.forEach((q, idx) => {
        if (answers[idx] === q.correctIndex) {
          hits += 1;
          rec = q.level;
        }
      });
      state.selectedLevel = rec;
      const first = state.curriculum.lessons.find((l) => l.level === rec);
      if (first) state.selectedLessonId = first.id;
      document.getElementById('placement-modal').classList.add('hidden');
      state.view = 'lessons';
      showAlert(`Placement result: ${hits}/${qs.length} correct → Starting at ${rec}. Sign in with SSO to save progress!`);
      render();
      return;
    }

    const res = await api('/api/placement', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
    state.progress = res.progress;
    state.user = res.progress.user;
    state.selectedLevel = res.recommendedLevel;
    const first = state.curriculum.lessons.find((l) => l.level === res.recommendedLevel);
    if (first) state.selectedLessonId = first.id;
    document.getElementById('placement-modal').classList.add('hidden');
    state.view = 'lessons';
    showAlert(`Placement complete (${res.correctCount}/${res.total})! Your recommended CEFR level is ${res.recommendedLevel}.`);
    render();
  };
}

function renderAuthSlot() {
  const slot = document.getElementById('auth-slot');
  if (!state.user) {
    slot.innerHTML = `<button class="btn btn-primary btn-sm" id="btn-open-sso">Sign in (SSO)</button>`;
    document.getElementById('btn-open-sso').onclick = openSsoModal;
    return;
  }
  const currentCefr = state.progress?.currentCefr || 'A1';
  slot.innerHTML = `
    <div class="user-pill">
      <span class="badge-soft">${esc(currentCefr)}</span>
      <strong>${esc(state.user.name)}</strong>
      <button class="pill-btn" id="btn-logout" style="padding:0.2rem 0.55rem;">Sign out</button>
    </div>
  `;
  document.getElementById('btn-logout').onclick = async () => {
    await api('/api/auth/logout', { method: 'POST' });
    state.user = null;
    state.progress = null;
    render();
  };
}

function render() {
  renderAuthSlot();

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === state.view);
  });

  const modeBtn = document.getElementById('mode-toggle');
  modeBtn.textContent = state.studyMode === 'bilingual' ? 'EN + DE Mode' : 'DE Focus (Hover EN)';
  modeBtn.classList.toggle('immersive', state.studyMode === 'immersive');

  const root = document.getElementById('view-root');
  if (!state.curriculum) {
    root.innerHTML = '<div class="loading-state">Loading curriculum...</div>';
    return;
  }

  if (state.view === 'dashboard') {
    root.innerHTML = renderDashboardView(state);
  } else if (state.view === 'lessons') {
    root.innerHTML = renderLessonsView(state);
  } else if (state.view === 'flashcards') {
    root.innerHTML = renderFlashcardsView(state);
  } else if (state.view === 'cheatsheet') {
    root.innerHTML = renderCheatsheetView(state);
  }

  bindDynamicEvents();
}

function requireAuthOrPrompt() {
  if (state.user) return true;
  openSsoModal();
  return false;
}

function bindDynamicEvents() {
  const targetSelect = document.getElementById('target-cefr-select');
  if (targetSelect) {
    targetSelect.onchange = async (e) => {
      const updated = await api('/api/preferences', {
        method: 'PATCH',
        body: JSON.stringify({ targetCefr: e.target.value }),
      });
      state.progress = updated;
      state.user = updated.user;
      render();
    };
  }

  const quizForm = document.getElementById('lesson-quiz-form');
  if (quizForm) {
    quizForm.onsubmit = async (e) => {
      e.preventDefault();
      if (!requireAuthOrPrompt()) return;
      const lessonId = quizForm.dataset.lessonId;
      const lesson = state.curriculum.lessons.find((l) => l.id === lessonId);
      const formData = new FormData(quizForm);
      const answers = lesson.quiz.map((q) => {
        const val = formData.get(`quiz-${q.id}`);
        return val === null ? -1 : Number(val);
      });
      const res = await api('/api/progress/quiz', {
        method: 'POST',
        body: JSON.stringify({ lessonId, answers }),
      });
      state.progress = res.progress;
      state.user = res.progress.user;
      state.quizResult = {
        lessonId,
        attempt: res.attempt,
        breakdown: res.breakdown,
      };
      render();
    };
  }
}

document.addEventListener('click', async (e) => {
  const blurTarget = e.target.closest('.en-blur');
  if (blurTarget) {
    blurTarget.classList.toggle('revealed');
  }

  const navBtn = e.target.closest('.nav-btn');
  if (navBtn) {
    state.view = navBtn.dataset.view;
    render();
    return;
  }

  const actionEl = e.target.closest('[data-action]');
  if (!actionEl) return;

  const { action } = actionEl.dataset;

  if (action === 'speak') {
    e.stopPropagation();
    speakGerman(actionEl.dataset.text || '');
    return;
  }

  if (action === 'open-sso') {
    openSsoModal();
    return;
  }

  if (action === 'open-placement') {
    openPlacementModal();
    return;
  }

  if (action === 'open-level') {
    const level = actionEl.dataset.level;
    state.selectedLevel = level;
    const first = state.curriculum.lessons.find((l) => l.level === level);
    if (first) state.selectedLessonId = first.id;
    state.view = 'lessons';
    state.quizResult = null;
    render();
    return;
  }

  if (action === 'open-lesson') {
    const lessonId = actionEl.dataset.lessonId;
    const lesson = state.curriculum.lessons.find((l) => l.id === lessonId);
    if (lesson) {
      state.selectedLevel = lesson.level;
      state.selectedLessonId = lesson.id;
      state.view = 'lessons';
      state.quizResult = null;
      render();
    }
    return;
  }

  if (action === 'select-level') {
    const level = actionEl.dataset.level;
    state.selectedLevel = level;
    const first = state.curriculum.lessons.find((l) => l.level === level);
    if (first) state.selectedLessonId = first.id;
    state.quizResult = null;
    render();
    return;
  }

  if (action === 'select-lesson') {
    state.selectedLessonId = actionEl.dataset.lessonId;
    state.quizResult = null;
    render();
    return;
  }

  if (action === 'complete-lesson') {
    if (!requireAuthOrPrompt()) return;
    const updated = await api('/api/progress/lesson', {
      method: 'POST',
      body: JSON.stringify({ lessonId: actionEl.dataset.lessonId }),
    });
    state.progress = updated;
    state.user = updated.user;
    render();
    return;
  }

  if (action === 'toggle-vocab-mastered') {
    if (!requireAuthOrPrompt()) return;
    const updated = await api('/api/progress/vocab', {
      method: 'POST',
      body: JSON.stringify({
        vocabId: actionEl.dataset.vocabId,
        masteryScore: Number(actionEl.dataset.nextScore),
      }),
    });
    state.progress = updated;
    state.user = updated.user;
    render();
    return;
  }

  if (action === 'set-flashcard-filter') {
    state.flashcardFilter = actionEl.dataset.filter;
    state.flashcardIndex = 0;
    state.flashcardFlipped = false;
    render();
    return;
  }

  if (action === 'flip-flashcard') {
    state.flashcardFlipped = !state.flashcardFlipped;
    render();
    return;
  }

  if (action === 'prev-flashcard') {
    state.flashcardIndex -= 1;
    state.flashcardFlipped = false;
    render();
    return;
  }

  if (action === 'next-flashcard') {
    state.flashcardIndex += 1;
    state.flashcardFlipped = false;
    render();
    return;
  }

  if (action === 'rate-flashcard') {
    if (!requireAuthOrPrompt()) return;
    const updated = await api('/api/progress/vocab', {
      method: 'POST',
      body: JSON.stringify({
        vocabId: actionEl.dataset.vocabId,
        masteryScore: Number(actionEl.dataset.score),
      }),
    });
    state.progress = updated;
    state.user = updated.user;
    state.flashcardIndex += 1;
    state.flashcardFlipped = false;
    render();
  }
});

document.getElementById('mode-toggle').onclick = async () => {
  state.studyMode = state.studyMode === 'bilingual' ? 'immersive' : 'bilingual';
  if (state.user) {
    const updated = await api('/api/preferences', {
      method: 'PATCH',
      body: JSON.stringify({ studyMode: state.studyMode }),
    });
    state.progress = updated;
    state.user = updated.user;
  }
  render();
};

document.getElementById('brand-link').onclick = (e) => {
  e.preventDefault();
  state.view = 'dashboard';
  render();
};

document.getElementById('close-sso-modal').onclick = closeSsoModal;
document.getElementById('close-placement-modal').onclick = () => {
  document.getElementById('placement-modal').classList.add('hidden');
};

async function init() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('auth_error')) {
    showAlert(`SSO sign-in failed: ${params.get('auth_error')}`);
    window.history.replaceState({}, '', '/');
  }

  const [curriculumData, providersData, meData] = await Promise.all([
    api('/api/curriculum'),
    api('/api/auth/providers'),
    api('/api/auth/me'),
  ]);

  state.curriculum = curriculumData;
  state.providers = providersData.providers;
  if (meData.authenticated) {
    state.user = meData.user;
    state.progress = meData.progress;
    state.studyMode = meData.user.studyMode || 'bilingual';
  }
  render();
}

init().catch((err) => {
  showAlert(err.message || 'Failed to load DeutschWeg');
});
