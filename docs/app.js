import {
  esc,
  speakGerman,
  renderDashboardView,
  renderLessonsView,
  renderFlashcardsView,
  renderCheatsheetView,
} from './components.js';
import {
  getConfiguredProviders,
  getEffectiveSsoConfig,
  getRedirectUri,
  saveSsoRuntimeConfig,
  getCurrentSessionUser,
  signOutSso,
  signUpSimple,
  loginSimple,
  signInWithDemoSso,
  startPkceLogin,
  handlePkceCallbackIfPresent,
} from './auth-client.js';
import {
  loadUserProgressData,
  markPageCompleted,
  setVocabMastery,
  recordPageQuiz,
  updateUserPreferences,
  computeCefrSummary,
} from './cefr-store.js';
import { musicPlayer } from './music-player.js';
import {
  generateCheatsheetPdfBytes,
  generateLevelCheatsheetPdfBytes,
  generateLevelPdfBytes,
  triggerPdfDownload,
} from './pdf-export.js';

const state = {
  view: 'dashboard',
  manifest: null,
  levelCache: {},
  user: null,
  rawProgress: null,
  summary: null,
  selectedLevel: 'A1',
  selectedPageNumber: 1,
  selectedCheatsheetLevel: 'A1',
  studyMode: 'bilingual',
  flashcardFilter: 'ALL',
  flashcardIndex: 0,
  flashcardFlipped: false,
  quizResult: null,
};

function recomputeSummary() {
  if (!state.manifest) return;
  state.rawProgress = state.user ? loadUserProgressData(state.user) : null;
  state.summary = computeCefrSummary(state.manifest, state.user, state.rawProgress);
  if (state.user && state.rawProgress?.studyMode) {
    state.studyMode = state.rawProgress.studyMode;
  }
}

function showAlert(msg) {
  const banner = document.getElementById('alert-banner');
  banner.innerHTML = `<span>${esc(msg)}</span><button class="icon-btn" id="dismiss-alert">✕</button>`;
  banner.classList.remove('hidden');
  document.getElementById('dismiss-alert').onclick = () => banner.classList.add('hidden');
}

async function ensureLevelLoaded(levelCode) {
  const code = levelCode.toUpperCase();
  if (state.levelCache[code]) return state.levelCache[code];
  const meta = state.manifest.levels.find((l) => l.code === code);
  if (!meta) return null;
  const res = await fetch(meta.dataFile);
  if (!res.ok) throw new Error(`Failed to load ${code} pages.`);
  const data = await res.json();
  state.levelCache[code] = data;
  return data;
}

function updateHashRoute() {
  if (state.view === 'lessons') {
    window.location.hash = `#/level/${state.selectedLevel}/page/${state.selectedPageNumber}`;
  } else {
    window.location.hash = `#/${state.view}`;
  }
}

function parseHashRoute() {
  const h = window.location.hash || '';
  const pageMatch = h.match(/^#\/level\/(A1|A2|B1|B2|C1|C2)\/page\/(\d+)$/i);
  if (pageMatch) {
    state.view = 'lessons';
    state.selectedLevel = pageMatch[1].toUpperCase();
    state.selectedPageNumber = Math.max(1, Math.min(100, Number(pageMatch[2])));
    return;
  }
  if (h === '#/flashcards') state.view = 'flashcards';
  else if (h === '#/cheatsheet') state.view = 'cheatsheet';
  else if (h === '#/lessons') state.view = 'lessons';
  else state.view = 'dashboard';
}

function setAuthFeedback(msg = '', isOk = false) {
  const el = document.getElementById('auth-error-msg');
  if (!msg) {
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  el.textContent = msg;
  el.classList.toggle('ok', isOk);
  el.classList.remove('hidden');
}

function setAuthModalTab(tab) {
  document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.authTab === tab);
  });
  document.getElementById('simple-login-form').classList.toggle('hidden', tab !== 'login');
  document.getElementById('simple-signup-form').classList.toggle('hidden', tab !== 'signup');
  document.getElementById('sso-setup-form').classList.toggle('hidden', tab !== 'sso');
  setAuthFeedback('');
}

function renderSsoProviderButtons() {
  const providers = getConfiguredProviders();
  const listEl = document.getElementById('sso-providers-list');
  const demoDrawer = document.getElementById('demo-sso-drawer');

  listEl.innerHTML = providers
    .map((p) => {
      if (p.enabled) {
        return `
          <button class="sso-provider-btn" type="button" data-sso-provider="${esc(p.id)}">
            <span>Sign in with ${esc(p.name)}</span>
            <span class="badge-soft">${p.id === 'demo' ? 'Instant SSO →' : 'PKCE SSO →'}</span>
          </button>
        `;
      }
      return `
        <button class="sso-provider-btn" type="button" data-sso-configure="${esc(p.id)}">
          <span>${esc(p.name)} SSO</span>
          <span class="small muted">Click to configure →</span>
        </button>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-sso-provider]').forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.dataset.ssoProvider;
      if (id === 'demo') {
        demoDrawer.classList.toggle('hidden');
        return;
      }
      try {
        await startPkceLogin(id);
      } catch (err) {
        setAuthFeedback(err.message);
      }
    };
  });

  listEl.querySelectorAll('[data-sso-configure]').forEach((btn) => {
    btn.onclick = () => {
      setAuthModalTab('sso');
    };
  });
}

function openSsoModal(initialTab = 'login') {
  const demoDrawer = document.getElementById('demo-sso-drawer');
  demoDrawer.classList.add('hidden');
  setAuthModalTab(initialTab);
  renderSsoProviderButtons();

  const cfg = getEffectiveSsoConfig();
  document.getElementById('sso-redirect-uri-box').textContent = getRedirectUri();
  document.getElementById('cfg-google-client-id').value = cfg.google.clientId || '';
  document.getElementById('cfg-oidc-name').value = cfg.oidc.name || '';
  document.getElementById('cfg-oidc-client-id').value = cfg.oidc.clientId || '';
  document.getElementById('cfg-oidc-auth-url').value = cfg.oidc.authorizeUrl || '';
  document.getElementById('cfg-oidc-token-url').value = cfg.oidc.tokenUrl || '';
  document.getElementById('cfg-oidc-userinfo-url').value = cfg.oidc.userinfoUrl || '';

  document.getElementById('sso-modal').classList.remove('hidden');
}

function closeSsoModal() {
  document.getElementById('sso-modal').classList.add('hidden');
}

function openPlacementModal() {
  const body = document.getElementById('placement-body');
  const qs = state.manifest.placementQuestions || [];
  body.innerHTML = `
    <p class="small muted">Answer 6 quick A1–C2 questions to find your recommended starting CEFR level.</p>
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
    let recommended = 'A1';
    let hits = 0;
    qs.forEach((q, idx) => {
      if (Number(formData.get(`pq-${idx}`)) === q.correctIndex) {
        hits += 1;
        recommended = q.level;
      }
    });

    if (state.user) {
      updateUserPreferences(state.user, { targetCefr: recommended });
      recomputeSummary();
    }

    document.getElementById('placement-modal').classList.add('hidden');
    await openLevelPage(recommended, 1);
    showAlert(`Placement result: ${hits}/${qs.length} correct → Starting at ${recommended} (Page 1/100).`);
  };
}

function renderAuthSlot() {
  const slot = document.getElementById('auth-slot');
  if (!state.user) {
    slot.innerHTML = `<button class="btn btn-primary btn-sm" id="btn-open-sso">Sign In / Sign Up</button>`;
    document.getElementById('btn-open-sso').onclick = () => openSsoModal('login');
    return;
  }
  const currentCefr = state.summary?.currentCefr || 'A1';
  slot.innerHTML = `
    <div class="user-pill">
      <span class="badge-soft">${esc(currentCefr)}</span>
      <strong>${esc(state.user.name)}</strong>
      <button class="pill-btn" id="btn-logout" style="padding:0.2rem 0.55rem;">Sign out</button>
    </div>
  `;
  document.getElementById('btn-logout').onclick = () => {
    signOutSso();
    state.user = null;
    recomputeSummary();
    render();
  };
}

function render() {
  renderAuthSlot();

  document.querySelectorAll('.nav-btn, .mobile-nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === state.view);
  });

  const modeBtn = document.getElementById('mode-toggle');
  modeBtn.textContent = state.studyMode === 'bilingual' ? 'EN + DE' : 'DE Focus';
  modeBtn.classList.toggle('immersive', state.studyMode === 'immersive');

  const root = document.getElementById('view-root');
  if (!state.manifest) {
    root.innerHTML = '<div class="loading-state">Loading A1–C2 CEFR curriculum...</div>';
    return;
  }

  if (state.view === 'dashboard') {
    root.innerHTML = renderDashboardView(state);
  } else if (state.view === 'lessons') {
    root.innerHTML = renderLessonsView({
      ...state,
      levelData: state.levelCache[state.selectedLevel] || null,
    });
  } else if (state.view === 'flashcards') {
    root.innerHTML = renderFlashcardsView(state);
  } else if (state.view === 'cheatsheet') {
    root.innerHTML = renderCheatsheetView(state);
  }

  bindDynamicEvents();
}

async function openLevelPage(levelCode, pageNumber = 1) {
  state.view = 'lessons';
  state.selectedLevel = levelCode.toUpperCase();
  state.selectedPageNumber = Math.max(1, Math.min(100, Number(pageNumber) || 1));
  state.quizResult = null;
  updateHashRoute();
  render();
  await ensureLevelLoaded(state.selectedLevel);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function requireAuthOrPrompt() {
  if (state.user) return true;
  openSsoModal();
  return false;
}

function bindDynamicEvents() {
  const targetSelect = document.getElementById('target-cefr-select');
  if (targetSelect) {
    targetSelect.onchange = (e) => {
      if (!state.user) return;
      updateUserPreferences(state.user, { targetCefr: e.target.value });
      recomputeSummary();
      render();
    };
  }

  const unitSelect = document.getElementById('unit-select');
  if (unitSelect) {
    unitSelect.onchange = (e) => {
      const unitNum = Number(e.target.value);
      const firstPageOfUnit = (unitNum - 1) * 10 + 1;
      openLevelPage(state.selectedLevel, firstPageOfUnit);
    };
  }

  const jumpForm = document.getElementById('jump-page-form');
  if (jumpForm) {
    jumpForm.onsubmit = (e) => {
      e.preventDefault();
      const val = Number(document.getElementById('jump-page-input').value);
      openLevelPage(state.selectedLevel, val);
    };
  }

  const quizForm = document.getElementById('page-quiz-form');
  if (quizForm) {
    quizForm.onsubmit = (e) => {
      e.preventDefault();
      if (!requireAuthOrPrompt()) return;
      const pageId = quizForm.dataset.pageId;
      const levelData = state.levelCache[state.selectedLevel];
      const page = levelData.pages.find((p) => p.id === pageId);
      const formData = new FormData(quizForm);
      const answers = page.quiz.map((q) => {
        const val = formData.get(`quiz-${q.id}`);
        return val === null ? -1 : Number(val);
      });
      const res = recordPageQuiz(state.user, page, answers);
      if (res.attempt.percentage >= 66) {
        musicPlayer.playSuccessChime();
      }
      recomputeSummary();
      state.quizResult = {
        pageId,
        attempt: res.attempt,
        breakdown: res.breakdown,
      };
      render();
    };
  }
}

document.addEventListener('click', async (e) => {
  const blurTarget = e.target.closest('.en-blur');
  if (blurTarget) blurTarget.classList.toggle('revealed');

  const navBtn = e.target.closest('.nav-btn, .mobile-nav-btn');
  if (navBtn) {
    const view = navBtn.dataset.view;
    if (view === 'lessons') {
      await openLevelPage(state.selectedLevel, state.selectedPageNumber);
    } else {
      state.view = view;
      updateHashRoute();
      render();
    }
    return;
  }

  const actionEl = e.target.closest('[data-action]');
  if (!actionEl) return;

  const { action } = actionEl.dataset;

  if (action === 'speak') {
    e.stopPropagation();
    musicPlayer.duckTemporarily(2400);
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

  if (action === 'select-cheatsheet-level') {
    state.selectedCheatsheetLevel = (actionEl.dataset.level || 'ALL').toUpperCase();
    render();
    return;
  }

  if (action === 'download-cheatsheet-pdf') {
    const originalText = actionEl.textContent;
    actionEl.disabled = true;
    actionEl.textContent = 'Generating PDF...';
    try {
      const bytes = generateCheatsheetPdfBytes(state.manifest);
      triggerPdfDownload(bytes, 'DeutschWeg-Master-Cheat-Sheet-A1-C2.pdf');
    } finally {
      actionEl.disabled = false;
      actionEl.textContent = originalText;
    }
    return;
  }

  if (action === 'download-level-cheatsheet-pdf') {
    const levelCode = (actionEl.dataset.level || 'A1').toUpperCase();
    const originalText = actionEl.textContent;
    actionEl.disabled = true;
    actionEl.textContent = `Preparing ${levelCode} Cheat Sheet...`;
    try {
      const bytes = generateLevelCheatsheetPdfBytes(state.manifest, levelCode);
      triggerPdfDownload(bytes, `DeutschWeg-${levelCode}-Cheat-Sheet.pdf`);
    } catch (err) {
      showAlert(err.message || `Failed to generate ${levelCode} Cheat Sheet PDF`);
    } finally {
      actionEl.disabled = false;
      actionEl.textContent = originalText;
    }
    return;
  }

  if (action === 'download-level-pdf') {
    const levelCode = (actionEl.dataset.level || 'A1').toUpperCase();
    const originalText = actionEl.textContent;
    actionEl.disabled = true;
    actionEl.textContent = `Preparing ${levelCode} PDF...`;
    try {
      const levelData = await ensureLevelLoaded(levelCode);
      const bytes = generateLevelPdfBytes(levelData);
      triggerPdfDownload(bytes, `DeutschWeg-${levelCode}-Complete-100-Pages.pdf`);
    } catch (err) {
      showAlert(err.message || `Failed to generate ${levelCode} PDF`);
    } finally {
      actionEl.disabled = false;
      actionEl.textContent = originalText;
    }
    return;
  }

  if (action === 'open-page') {
    await openLevelPage(actionEl.dataset.level, Number(actionEl.dataset.page || 1));
    return;
  }

  if (action === 'select-level') {
    await openLevelPage(actionEl.dataset.level, 1);
    return;
  }

  if (action === 'select-page') {
    await openLevelPage(state.selectedLevel, Number(actionEl.dataset.page));
    return;
  }

  if (action === 'complete-page') {
    if (!requireAuthOrPrompt()) return;
    markPageCompleted(state.user, actionEl.dataset.pageId);
    musicPlayer.playSuccessChime();
    recomputeSummary();
    render();
    return;
  }

  if (action === 'toggle-vocab-mastered') {
    if (!requireAuthOrPrompt()) return;
    setVocabMastery(state.user, actionEl.dataset.vocabId, Number(actionEl.dataset.nextScore));
    recomputeSummary();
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
    setVocabMastery(state.user, actionEl.dataset.vocabId, Number(actionEl.dataset.score));
    recomputeSummary();
    state.flashcardIndex += 1;
    state.flashcardFlipped = false;
    render();
  }
});

// Auth modal tabs, simple login/signup, SSO config & demo SSO
document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
  btn.onclick = () => setAuthModalTab(btn.dataset.authTab);
});

document.getElementById('toggle-sso-setup').onclick = () => {
  const setupForm = document.getElementById('sso-setup-form');
  if (setupForm.classList.contains('hidden')) {
    setAuthModalTab('sso');
  } else {
    setAuthModalTab('login');
  }
};

document.getElementById('simple-login-form').onsubmit = async (e) => {
  e.preventDefault();
  setAuthFeedback('');
  try {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    state.user = await loginSimple({ email, password });
    closeSsoModal();
    recomputeSummary();
    render();
  } catch (err) {
    setAuthFeedback(err.message);
  }
};

document.getElementById('simple-signup-form').onsubmit = async (e) => {
  e.preventDefault();
  setAuthFeedback('');
  try {
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const targetCefr = document.getElementById('signup-cefr').value;
    state.user = await signUpSimple({ name, email, password, targetCefr });
    updateUserPreferences(state.user, { targetCefr });
    closeSsoModal();
    recomputeSummary();
    render();
    showAlert(`Welcome, ${state.user.name}! Your account is ready (Target: ${targetCefr}).`);
  } catch (err) {
    setAuthFeedback(err.message);
  }
};

document.getElementById('sso-setup-form').onsubmit = (e) => {
  e.preventDefault();
  saveSsoRuntimeConfig({
    googleClientId: document.getElementById('cfg-google-client-id').value.trim(),
    oidcName: document.getElementById('cfg-oidc-name').value.trim() || 'Enterprise SSO',
    oidcClientId: document.getElementById('cfg-oidc-client-id').value.trim(),
    oidcAuthorizeUrl: document.getElementById('cfg-oidc-auth-url').value.trim(),
    oidcTokenUrl: document.getElementById('cfg-oidc-token-url').value.trim(),
    oidcUserinfoUrl: document.getElementById('cfg-oidc-userinfo-url').value.trim(),
  });
  renderSsoProviderButtons();
  setAuthFeedback('SSO configuration saved! Enabled SSO buttons are now active below.', true);
};

// Demo SSO preset buttons & form
document.querySelectorAll('[data-demo-preset]').forEach((btn) => {
  btn.onclick = () => {
    const [name, email] = btn.dataset.demoPreset.split('|');
    state.user = signInWithDemoSso({ name, email });
    closeSsoModal();
    recomputeSummary();
    render();
  };
});

document.getElementById('demo-sso-form').onsubmit = (e) => {
  e.preventDefault();
  const name = document.getElementById('demo-name').value;
  const email = document.getElementById('demo-email').value;
  state.user = signInWithDemoSso({ name, email });
  closeSsoModal();
  recomputeSummary();
  render();
};

document.getElementById('mode-toggle').onclick = () => {
  state.studyMode = state.studyMode === 'bilingual' ? 'immersive' : 'bilingual';
  if (state.user) {
    updateUserPreferences(state.user, { studyMode: state.studyMode });
    recomputeSummary();
  }
  render();
};

document.getElementById('brand-link').onclick = (e) => {
  e.preventDefault();
  state.view = 'dashboard';
  updateHashRoute();
  render();
};

document.getElementById('close-sso-modal').onclick = closeSsoModal;
document.getElementById('close-placement-modal').onclick = () => {
  document.getElementById('placement-modal').classList.add('hidden');
};

function setupMusicDock() {
  const toggleBtn = document.getElementById('music-toggle-btn');
  const trackSelect = document.getElementById('music-track-select');
  const volumeSlider = document.getElementById('music-volume');

  const syncDockUi = ({ isPlaying, trackId, volume }) => {
    toggleBtn.textContent = isPlaying ? '⏸ Pause Music' : '🎵 Play Music';
    toggleBtn.classList.toggle('playing', isPlaying);
    trackSelect.value = trackId;
    volumeSlider.value = String(volume);
  };

  musicPlayer.onChange = syncDockUi;
  syncDockUi({
    isPlaying: musicPlayer.isPlaying,
    trackId: musicPlayer.trackId,
    volume: musicPlayer.volume,
  });

  toggleBtn.onclick = () => musicPlayer.toggle();
  trackSelect.onchange = (e) => musicPlayer.setTrack(e.target.value);
  volumeSlider.oninput = (e) => musicPlayer.setVolume(e.target.value);
}

setupMusicDock();

window.addEventListener('hashchange', async () => {
  parseHashRoute();
  if (state.view === 'lessons') {
    await ensureLevelLoaded(state.selectedLevel);
  }
  render();
});

async function init() {
  const callbackResult = await handlePkceCallbackIfPresent();
  if (callbackResult.handled && callbackResult.error) {
    showAlert(`SSO sign-in error: ${callbackResult.error}`);
  }

  state.user = callbackResult.user || getCurrentSessionUser();
  const manifestRes = await fetch('./data/manifest.json');
  if (!manifestRes.ok) throw new Error('Failed to load curriculum manifest.');
  state.manifest = await manifestRes.json();

  parseHashRoute();
  if (state.view === 'lessons') {
    await ensureLevelLoaded(state.selectedLevel);
  }
  recomputeSummary();
  render();
}

init().catch((err) => {
  showAlert(err.message || 'Failed to initialize DeutschWeg');
});
