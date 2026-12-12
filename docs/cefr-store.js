const STORE_PREFIX = 'dw_cefr_progress_v2:';

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayIsoDate() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function defaultState() {
  return {
    targetCefr: 'B2',
    studyMode: 'bilingual',
    xp: 0,
    streakDays: 1,
    lastStudyDate: todayIsoDate(),
    completedPages: {}, // pageId -> timestamp
    vocabMastery: {}, // vocabId -> 0..3
    bestQuizzes: {}, // pageId -> 0..100
    recentQuizzes: [], // [{ pageId, level, score, total, percentage, date }]
  };
}

function storageKey(user) {
  return `${STORE_PREFIX}${user.provider}:${user.subject}`;
}

export function loadUserProgressData(user) {
  if (!user) return defaultState();
  try {
    const raw = localStorage.getItem(storageKey(user));
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

export function saveUserProgressData(user, data) {
  if (!user) return;
  localStorage.setItem(storageKey(user), JSON.stringify(data));

  const remoteUrl = window.DEUTSCHWEG_CONFIG?.remoteSyncUrl;
  if (remoteUrl) {
    fetch(remoteUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userKey: `${user.provider}:${user.subject}`,
        email: user.email,
        data,
      }),
    }).catch(() => {});
  }
}

function awardXpAndStreak(data, xpDelta) {
  const today = todayIsoDate();
  const yesterday = yesterdayIsoDate();
  let streakDays = data.streakDays || 1;
  if (data.lastStudyDate === yesterday) {
    streakDays += 1;
  } else if (data.lastStudyDate && data.lastStudyDate !== today) {
    streakDays = 1;
  }
  return {
    ...data,
    xp: (data.xp || 0) + xpDelta,
    streakDays,
    lastStudyDate: today,
  };
}

export function markPageCompleted(user, pageId) {
  let data = loadUserProgressData(user);
  const alreadyDone = Boolean(data.completedPages[pageId]);
  data.completedPages = { ...data.completedPages, [pageId]: new Date().toISOString() };
  data = awardXpAndStreak(data, alreadyDone ? 2 : 15);
  saveUserProgressData(user, data);
  return data;
}

export function setVocabMastery(user, vocabId, score) {
  let data = loadUserProgressData(user);
  const clamped = Math.max(0, Math.min(3, Number(score) || 0));
  data.vocabMastery = { ...data.vocabMastery, [vocabId]: clamped };
  data = awardXpAndStreak(data, clamped >= 2 ? 5 : 2);
  saveUserProgressData(user, data);
  return data;
}

export function recordPageQuiz(user, page, answers) {
  let data = loadUserProgressData(user);
  let score = 0;
  const breakdown = page.quiz.map((q, idx) => {
    const selectedIndex = answers[idx];
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      questionId: q.id,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      explanationEn: q.explanationEn,
      explanationDe: q.explanationDe,
    };
  });

  const total = Math.max(1, page.quiz.length);
  const percentage = Math.round((score / total) * 100);
  const prevBest = data.bestQuizzes[page.id] || 0;
  if (percentage > prevBest) {
    data.bestQuizzes = { ...data.bestQuizzes, [page.id]: percentage };
  }
  if (percentage >= 66) {
    data.completedPages = { ...data.completedPages, [page.id]: new Date().toISOString() };
  }

  data.recentQuizzes = [
    {
      pageId: page.id,
      level: page.level,
      pageNumber: page.pageNumber,
      score,
      total,
      percentage,
      date: new Date().toISOString(),
    },
    ...(data.recentQuizzes || []),
  ].slice(0, 15);

  data = awardXpAndStreak(data, score * 10 + 5);
  saveUserProgressData(user, data);
  return {
    attempt: { score, total, percentage },
    breakdown,
    data,
  };
}

export function updateUserPreferences(user, { targetCefr, studyMode }) {
  const data = loadUserProgressData(user);
  if (targetCefr) data.targetCefr = targetCefr;
  if (studyMode) data.studyMode = studyMode;
  saveUserProgressData(user, data);
  return data;
}

export function computeCefrSummary(manifest, user, rawData) {
  const data = rawData || defaultState();
  const completedPages = data.completedPages || {};
  const vocabMastery = data.vocabMastery || {};
  const bestQuizzes = data.bestQuizzes || {};

  const levels = manifest.levels.map((lvl) => {
    const totalPages = lvl.pagesCount; // 100 per level
    const pageIds = lvl.pageIndex.map((p) => p.id);
    const pagesCompleted = pageIds.filter((id) => Boolean(completedPages[id])).length;

    const lvlVocab = manifest.vocabulary.filter((v) => v.level === lvl.code);
    const vocabTotal = lvlVocab.length;
    const vocabMastered = lvlVocab.filter((v) => (vocabMastery[v.id] || 0) >= 2).length;

    const quizScores = pageIds.map((id) => bestQuizzes[id]).filter((s) => typeof s === 'number');
    const avgQuizPct =
      quizScores.length > 0
        ? Math.round(quizScores.reduce((sum, s) => sum + s, 0) / quizScores.length)
        : 0;

    // Weighted CEFR mastery across all 100 pages + vocab + quizzes
    const pagesPct = totalPages > 0 ? (pagesCompleted / totalPages) * 100 : 0;
    const vocabPct = vocabTotal > 0 ? (vocabMastered / vocabTotal) * 100 : 0;
    const quizCoveragePct = totalPages > 0 ? (quizScores.length / totalPages) * avgQuizPct : 0;
    const progressPct = Math.round(pagesPct * 0.5 + quizCoveragePct * 0.3 + vocabPct * 0.2);

    let status = 'not_started';
    if (progressPct >= 80 && pagesCompleted >= Math.round(totalPages * 0.8)) {
      status = 'mastered';
    } else if (pagesCompleted > 0 || vocabMastered > 0 || quizScores.length > 0) {
      status = 'in_progress';
    }

    return {
      ...lvl,
      totalPages,
      pagesCompleted,
      vocabTotal,
      vocabMastered,
      avgQuizPct,
      progressPct,
      status,
    };
  });

  let currentCefr = 'A1';
  for (const l of levels) {
    if (l.progressPct >= 60) currentCefr = l.code;
  }

  let nextLevel = 'A1';
  let nextPageNumber = 1;
  outer: for (const l of manifest.levels) {
    for (const p of l.pageIndex) {
      if (!completedPages[p.id]) {
        nextLevel = l.code;
        nextPageNumber = p.pageNumber;
        break outer;
      }
    }
  }

  const totalPagesCompleted = Object.keys(completedPages).length;
  const totalVocabMastered = Object.values(vocabMastery).filter((v) => v >= 2).length;
  const allQuizzes = data.recentQuizzes || [];
  const overallQuizAvg =
    allQuizzes.length > 0
      ? Math.round(allQuizzes.reduce((s, q) => s + q.percentage, 0) / allQuizzes.length)
      : 0;

  const overallPct = Math.round(
    levels.reduce((s, l) => s + l.progressPct, 0) / Math.max(1, levels.length)
  );

  return {
    user: user
      ? {
          ...user,
          targetCefr: data.targetCefr,
          studyMode: data.studyMode,
          xp: data.xp || 0,
          streakDays: data.streakDays || 1,
        }
      : null,
    currentCefr,
    overallPct,
    totals: {
      pagesCompleted: totalPagesCompleted,
      pagesTotal: manifest.totalPages,
      vocabMastered: totalVocabMastered,
      vocabTotal: manifest.totalVocab,
      overallQuizAvg,
    },
    skills: {
      grammar: Math.round((totalPagesCompleted / Math.max(1, manifest.totalPages)) * 100),
      vocabulary: Math.round((totalVocabMastered / Math.max(1, manifest.totalVocab)) * 100),
      comprehension: overallQuizAvg,
    },
    levels,
    nextRecommended: { level: nextLevel, pageNumber: nextPageNumber },
    completedPages,
    vocabMastery,
    bestQuizzes,
    recentQuizzes: allQuizzes,
  };
}
