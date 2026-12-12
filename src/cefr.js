const { CEFR_LEVELS, ALL_LESSONS } = require('./data');

function computeCefrSummary(user, lessonProgress, vocabMastery, quizAttempts) {
  const completedSet = new Set(lessonProgress.map((p) => p.lesson_id));
  const vocabMap = new Map(vocabMastery.map((v) => [v.vocab_id, v]));

  const bestQuizByLesson = new Map();
  for (const attempt of quizAttempts) {
    const prev = bestQuizByLesson.get(attempt.lesson_id) ?? 0;
    if (attempt.percentage > prev) {
      bestQuizByLesson.set(attempt.lesson_id, attempt.percentage);
    }
  }

  const levels = CEFR_LEVELS.map((meta) => {
    const levelLessons = ALL_LESSONS.filter((l) => l.level === meta.code);
    const totalLessons = levelLessons.length;
    const completedLessons = levelLessons.filter((l) => completedSet.has(l.id)).length;

    const allVocabIds = levelLessons.flatMap((l) => l.vocabulary.map((v) => v.id));
    const totalVocab = allVocabIds.length;
    const masteredVocab = allVocabIds.filter((id) => (vocabMap.get(id)?.mastery_score ?? 0) >= 2).length;
    const reviewedVocab = allVocabIds.filter((id) => vocabMap.has(id)).length;

    const quizScores = levelLessons.map((l) => bestQuizByLesson.get(l.id) ?? 0);
    const avgBestQuizPct =
      totalLessons > 0 ? Math.round(quizScores.reduce((sum, v) => sum + v, 0) / totalLessons) : 0;

    const lessonPct = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
    const vocabPct = totalVocab > 0 ? (masteredVocab / totalVocab) * 100 : 0;

    // Weighted CEFR mastery score: 45% lesson completion, 35% quiz accuracy, 20% vocab mastery
    const progressPct = Math.round(lessonPct * 0.45 + avgBestQuizPct * 0.35 + vocabPct * 0.2);

    let status = 'not_started';
    if (progressPct >= 80 && completedLessons === totalLessons) {
      status = 'mastered';
    } else if (progressPct > 0 || completedLessons > 0 || reviewedVocab > 0) {
      status = 'in_progress';
    }

    return {
      ...meta,
      totalLessons,
      completedLessons,
      totalVocab,
      masteredVocab,
      reviewedVocab,
      avgBestQuizPct,
      progressPct,
      status,
    };
  });

  // Determine current achieved CEFR level based on highest level with >= 60% progress (or A1 baseline)
  let currentCefr = 'A1';
  for (const lvl of levels) {
    if (lvl.progressPct >= 60) {
      currentCefr = lvl.code;
    }
  }

  // Recommend next incomplete lesson starting from the earliest unfinished level
  const nextLesson =
    ALL_LESSONS.find((l) => !completedSet.has(l.id)) || ALL_LESSONS[ALL_LESSONS.length - 1];

  const totalLessonsCompleted = completedSet.size;
  const totalLessonsCount = ALL_LESSONS.length;
  const totalVocabMastered = vocabMastery.filter((v) => v.mastery_score >= 2).length;
  const totalVocabCount = ALL_LESSONS.reduce((acc, l) => acc + l.vocabulary.length, 0);

  const overallQuizAvg =
    quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((acc, q) => acc + q.percentage, 0) / quizAttempts.length)
      : 0;

  const overallPct = Math.round(
    levels.reduce((acc, l) => acc + l.progressPct, 0) / Math.max(1, levels.length)
  );

  return {
    user: user
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          provider: user.sso_provider,
          avatarUrl: user.avatar_url,
          targetCefr: user.target_cefr,
          studyMode: user.study_mode,
          xp: user.xp,
          streakDays: user.streak_days,
        }
      : null,
    currentCefr,
    overallPct,
    totals: {
      lessonsCompleted: totalLessonsCompleted,
      lessonsTotal: totalLessonsCount,
      vocabMastered: totalVocabMastered,
      vocabTotal: totalVocabCount,
      quizAttemptsCount: quizAttempts.length,
      overallQuizAvg,
    },
    skills: {
      grammar: Math.round((totalLessonsCompleted / Math.max(1, totalLessonsCount)) * 100),
      vocabulary: Math.round((totalVocabMastered / Math.max(1, totalVocabCount)) * 100),
      comprehension: overallQuizAvg,
    },
    levels,
    nextRecommendedLessonId: nextLesson ? nextLesson.id : 'a1-1',
    completedLessonIds: Array.from(completedSet),
    vocabMasteryMap: Object.fromEntries(vocabMastery.map((v) => [v.vocab_id, v.mastery_score])),
    bestQuizByLesson: Object.fromEntries(bestQuizByLesson),
    recentQuizzes: quizAttempts.slice(0, 8),
  };
}

module.exports = { computeCefrSummary };
