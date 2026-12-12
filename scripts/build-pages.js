const fs = require('node:fs');
const path = require('node:path');

const { A1_UNITS, A2_UNITS } = require('./blueprints/a1_a2_units');
const { B1_UNITS, B2_UNITS } = require('./blueprints/b1_b2_units');
const { C1_UNITS, C2_UNITS } = require('./blueprints/c1_c2_units');
const { CEFR_LEVELS, QUICK_GRAMMAR_CHEATSHEET, LEVEL_CHEATSHEETS, PLACEMENT_QUESTIONS } = require('../src/data');

const LEVEL_UNITS = {
  A1: A1_UNITS,
  A2: A2_UNITS,
  B1: B1_UNITS,
  B2: B2_UNITS,
  C1: C1_UNITS,
  C2: C2_UNITS,
};

const PAGE_ANGLES = [
  { labelEn: 'Core Pattern & Foundation', labelDe: 'Grundregel & Muster', minutes: 5 },
  { labelEn: 'Form & Endings Deep Dive', labelDe: 'Formen & Endungen', minutes: 6 },
  { labelEn: 'Word Order & Structure', labelDe: 'Satzbau & Wortstellung', minutes: 6 },
  { labelEn: 'High-Frequency Usage', labelDe: 'Alltagssprache im Kontext', minutes: 5 },
  { labelEn: 'English-Speaker Trap Check', labelDe: 'Typische Fehler vermeiden', minutes: 6 },
  { labelEn: 'Listening & Speaking Drill', labelDe: 'Hör- und Sprechtraining', minutes: 5 },
  { labelEn: 'Sentence Transformation', labelDe: 'Satzumformung & Praxis', minutes: 6 },
  { labelEn: 'Nuance & Contrast', labelDe: 'Vergleich & Feinheiten', minutes: 6 },
  { labelEn: 'Applied Dialogue Practice', labelDe: 'Dialogtraining', minutes: 6 },
  { labelEn: 'Unit Checkpoint & Review', labelDe: 'Zwischentest & Wiederholung', minutes: 8 },
];

function buildLevelPages(levelCode, units) {
  const pages = [];
  let pageCounter = 1;

  for (const unit of units) {
    const unitVocab = unit.vocab;
    const unitQuizzes = unit.quizzes;

    for (let idx = 0; idx < 10; idx += 1) {
      const pageNum = pageCounter;
      pageCounter += 1;
      const padded = String(pageNum).padStart(3, '0');
      const id = `${levelCode.toLowerCase()}-p${padded}`;
      const subTopic = unit.subTopics[idx] || `${unit.titleEn} — Part ${idx + 1}`;
      const angle = PAGE_ANGLES[idx];

      // Pick 4 focused vocabulary items per page (rotating smoothly through the 10-word unit bank)
      const pageVocab = [];
      for (let k = 0; k < 4; k += 1) {
        const v = unitVocab[(idx + k) % unitVocab.length];
        pageVocab.push({
          id: `${levelCode.toLowerCase()}-u${unit.unit}-v${((idx + k) % unitVocab.length) + 1}`,
          de: v.de,
          article: v.article,
          plural: v.plural,
          en: v.en,
          exampleDe: v.exDe || v.exampleDe || '',
          exampleEn: v.exEn || v.exampleEn || '',
          pronunciationHint: v.hint,
        });
      }

      // Build focused bilingual examples from unit vocab
      const examples = pageVocab.slice(0, 3).map((v) => {
        const hasArticlePrefix = v.article && v.de.toLowerCase().startsWith(`${v.article.toLowerCase()} `);
        const labelDe = v.article && !hasArticlePrefix ? `${v.article} ${v.de}` : v.de;
        return {
          de: v.exampleDe,
          en: v.exampleEn,
          note: `${labelDe} = ${v.en}`,
        };
      });

      // Rotate & include 2-4 quiz questions per page (checkpoint page 10 gets all 4)
      const quizCount = idx === 9 ? unitQuizzes.length : 3;
      const pageQuiz = [];
      for (let qk = 0; qk < quizCount; qk += 1) {
        const q = unitQuizzes[(idx + qk) % unitQuizzes.length];
        pageQuiz.push({
          id: `${id}-q${qk + 1}`,
          promptEn: q.promptEn,
          promptDe: q.promptDe,
          options: q.options,
          correctIndex: q.correctIndex,
          explanationEn: q.expEn,
          explanationDe: q.expDe,
        });
      }

      pages.push({
        id,
        level: levelCode,
        pageNumber: pageNum,
        unit: unit.unit,
        unitTitleEn: unit.titleEn,
        unitTitleDe: unit.titleDe,
        focusTag: `${unit.focusTag} · ${angle.labelEn}`,
        estimatedMinutes: angle.minutes,
        titleEn: `${subTopic}`,
        titleDe: `${unit.titleDe} — ${angle.labelDe} (${idx + 1}/10)`,
        quickSummaryEn: `${unit.explanationEn} Focus on: ${subTopic}.`,
        quickSummaryDe: `${unit.explanationDe} Schwerpunkt: ${angle.labelDe}.`,
        grammarRules: [
          {
            headingEn: `${subTopic} (${angle.labelEn})`,
            headingDe: `${unit.titleDe} — ${angle.labelDe}`,
            explanationEn: unit.explanationEn,
            explanationDe: unit.explanationDe,
            pattern: unit.pattern,
            quickTip: unit.quickTip,
            examples,
          },
        ],
        vocabulary: pageVocab,
        quiz: pageQuiz,
      });
    }
  }

  return pages;
}

function runBuild() {
  const docsDir = path.resolve(__dirname, '..', 'docs');
  const dataDir = path.join(docsDir, 'data');
  fs.mkdirSync(dataDir, { recursive: true });

  // Prevent GitHub Pages Jekyll processing
  fs.writeFileSync(path.join(docsDir, '.nojekyll'), '');

  const manifestLevels = [];
  const allVocabDeduplicated = new Map();

  for (const levelMeta of CEFR_LEVELS) {
    const code = levelMeta.code;
    const units = LEVEL_UNITS[code];
    const pages = buildLevelPages(code, units);

    // Collect deduplicated unit vocabulary for Flashcards & total vocab stats
    const levelVocab = [];
    for (const u of units) {
      u.vocab.forEach((v, vIdx) => {
        const vocabId = `${code.toLowerCase()}-u${u.unit}-v${vIdx + 1}`;
        const item = {
          id: vocabId,
          level: code,
          unit: u.unit,
          de: v.de,
          article: v.article,
          plural: v.plural,
          en: v.en,
          exampleDe: v.exDe || v.exampleDe || '',
          exampleEn: v.exEn || v.exampleEn || '',
          pronunciationHint: v.hint,
        };
        levelVocab.push(item);
        allVocabDeduplicated.set(vocabId, item);
      });
    }

    const levelPayload = {
      level: levelMeta,
      pagesCount: pages.length,
      units: units.map((u) => ({
        unit: u.unit,
        titleEn: u.titleEn,
        titleDe: u.titleDe,
        focusTag: u.focusTag,
        startPage: (u.unit - 1) * 10 + 1,
        endPage: u.unit * 10,
      })),
      pages,
    };

    fs.writeFileSync(path.join(dataDir, `${code.toLowerCase()}.json`), JSON.stringify(levelPayload));

    manifestLevels.push({
      ...levelMeta,
      pagesCount: pages.length,
      vocabCount: levelVocab.length,
      dataFile: `./data/${code.toLowerCase()}.json`,
      units: levelPayload.units,
      pageIndex: pages.map((p) => ({
        id: p.id,
        pageNumber: p.pageNumber,
        unit: p.unit,
        titleEn: p.titleEn,
        titleDe: p.titleDe,
        focusTag: p.focusTag,
      })),
    });
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    totalPages: manifestLevels.reduce((acc, l) => acc + l.pagesCount, 0),
    totalVocab: allVocabDeduplicated.size,
    levels: manifestLevels,
    cheatsheet: QUICK_GRAMMAR_CHEATSHEET,
    levelCheatsheets: LEVEL_CHEATSHEETS,
    placementQuestions: PLACEMENT_QUESTIONS,
    vocabulary: Array.from(allVocabDeduplicated.values()),
  };

  fs.writeFileSync(path.join(dataDir, 'manifest.json'), JSON.stringify(manifest));
  console.log(`Built ${manifest.totalPages} pages across ${manifest.levels.length} CEFR levels (${manifest.totalVocab} unique words) into ${dataDir}`);
}

if (require.main === module) {
  runBuild();
}

module.exports = { runBuild, buildLevelPages, LEVEL_UNITS };
