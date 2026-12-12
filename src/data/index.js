const { A1_A2_LESSONS } = require('./a1_a2');
const { B1_B2_LESSONS } = require('./b1_b2');
const { C1_C2_LESSONS } = require('./c1_c2');
const { LEVEL_CHEATSHEETS } = require('./level_cheatsheets');

const CEFR_LEVELS = [
  {
    code: 'A1',
    nameEn: 'Beginner',
    nameDe: 'Anfänger',
    band: 'Basic User',
    color: '#0f766e',
    canDoEn: 'Introduce yourself, ask simple questions, and use basic V2 sentences & Accusative.',
    canDoDe: 'Sich vorstellen, einfache Fragen stellen sowie die V2-Regel und den Akkusativ nutzen.',
  },
  {
    code: 'A2',
    nameEn: 'Elementary',
    nameDe: 'Grundlegende Kenntnisse',
    band: 'Basic User',
    color: '#0284c7',
    canDoEn: 'Talk about past events (Perfekt), use Dative prepositions, and connect ideas with weil/dass/wenn.',
    canDoDe: 'Über Vergangenes (Perfekt) sprechen, den Dativ sicher anwenden und Nebensätze bilden.',
  },
  {
    code: 'B1',
    nameEn: 'Intermediate',
    nameDe: 'Fortgeschrittene Sprachverwendung',
    band: 'Independent User',
    color: '#7c3aed',
    canDoEn: 'Use relative clauses, Präteritum, Konjunktiv II politeness, and um...zu purpose clauses.',
    canDoDe: 'Relativsätze, Präteritum, höflichen Konjunktiv II und Finalsätze (um...zu) verwenden.',
  },
  {
    code: 'B2',
    nameEn: 'Upper Intermediate',
    nameDe: 'Selbstständige Sprachverwendung',
    band: 'Independent User',
    color: '#c2410c',
    canDoEn: 'Handle passive voice, double connectors (je...desto), and Konjunktiv I reported speech.',
    canDoDe: 'Passivformen, zweiteilige Konnektoren und indirekte Rede (Konjunktiv I) beherrschen.',
  },
  {
    code: 'C1',
    nameEn: 'Advanced',
    nameDe: 'Fachkundige Sprachkenntnisse',
    band: 'Proficient User',
    color: '#be123c',
    canDoEn: 'Unpack extended participial attributes, Genitive nominal style, Funktionsverbgefüge & modal particles.',
    canDoDe: 'Partizipialattribute, Nominalstil, Funktionsverbgefüge und Modalpartikeln souverän einsetzen.',
  },
  {
    code: 'C2',
    nameEn: 'Mastery',
    nameDe: 'Annähernd muttersprachlich',
    band: 'Proficient User',
    color: '#4338ca',
    canDoEn: 'Command epistemic modals, literary conditionals, Vorfeld-es, idioms, and subtle registers.',
    canDoDe: 'Subjektive Modalverben, gehobene Syntax, Vorfeld-es und feine Stilregister meistern.',
  },
];

const ALL_LESSONS = [...A1_A2_LESSONS, ...B1_B2_LESSONS, ...C1_C2_LESSONS];

const QUICK_GRAMMAR_CHEATSHEET = {
  cases: [
    { caseName: 'Nominative (Who/What?)', masc: 'der / ein', fem: 'die / eine', neut: 'das / ein', plural: 'die / keine' },
    { caseName: 'Accusative (Direct Object)', masc: 'den / einen', fem: 'die / eine', neut: 'das / ein', plural: 'die / keine' },
    { caseName: 'Dative (Indirect / mit, zu, bei)', masc: 'dem / einem', fem: 'der / einer', neut: 'dem / einem', plural: 'den (+ -n)' },
    { caseName: 'Genitive (Possession / trotz, wegen)', masc: 'des / eines (+s)', fem: 'der / einer', neut: 'des / eines (+s)', plural: 'der / keiner' },
  ],
  wordOrder: [
    { type: 'Statement (V2)', formula: '[Topic / Subject] + [Conjugated Verb] + [Time-Manner-Place] + [Infinitive/Participle]' },
    { type: 'Yes/No Question (V1)', formula: '[Conjugated Verb] + [Subject] + [Rest]?' },
    { type: 'Subordinate (weil, dass, obwohl)', formula: '[Main Clause], + [weil/dass] + [Subject] + [Rest] + [Conjugated Verb].' },
    { type: 'Subordinate First', formula: '[Wenn/Weil ... Verb], + [Main Verb] + [Subject] + [Rest].' },
  ],
  falseFriends: [
    { de: 'aktuell', wrongGuess: 'actual', realMeaningEn: 'current / up-to-date (actual = tatsächlich)' },
    { de: 'eventuell', wrongGuess: 'eventually', realMeaningEn: 'possibly / maybe (eventually = schließlich)' },
    { de: 'bekommen', wrongGuess: 'to become', realMeaningEn: 'to receive / get (become = werden)' },
    { de: 'das Gymnasium', wrongGuess: 'gym', realMeaningEn: 'academic high school (gym = das Fitnessstudio)' },
    { de: 'fast', wrongGuess: 'fast / quick', realMeaningEn: 'almost (fast = schnell)' },
  ],
};

const PLACEMENT_QUESTIONS = [
  {
    id: 'p-a1',
    level: 'A1',
    promptEn: 'A1 Check: "Heute ___ ich Deutsch."',
    options: ['lerne', 'lernst', 'lernen', 'gelernt'],
    correctIndex: 0,
  },
  {
    id: 'p-a2',
    level: 'A2',
    promptEn: 'A2 Check: "Ich fahre jeden Tag mit ___ Bus zur Arbeit."',
    options: ['der', 'den', 'dem', 'das'],
    correctIndex: 2,
  },
  {
    id: 'p-b1',
    level: 'B1',
    promptEn: 'B1 Check: "Die Freunde, ___ wir helfen, wohnen in Köln."',
    options: ['die', 'den', 'denen', 'deren'],
    correctIndex: 2,
  },
  {
    id: 'p-b2',
    level: 'B2',
    promptEn: 'B2 Check: "Der Vertrag ist gestern unterschrieben ___."',
    options: ['geworden', 'worden', 'werden', 'wurde'],
    correctIndex: 1,
  },
  {
    id: 'p-c1',
    level: 'C1',
    promptEn: 'C1 Check: "___ der hohen Kosten wurde das Projekt fortgesetzt."',
    options: ['Obwohl', 'Trotz', 'Weil', 'Damit'],
    correctIndex: 1,
  },
  {
    id: 'p-c2',
    level: 'C2',
    promptEn: 'C2 Check: "Er ___ den Zug verpasst haben." (Speaker thinks it is ~80% likely)',
    options: ['will', 'soll', 'dürfte', 'darf'],
    correctIndex: 2,
  },
];

function getLessonById(lessonId) {
  return ALL_LESSONS.find((l) => l.id === lessonId) || null;
}

function getAllVocab() {
  const list = [];
  for (const lesson of ALL_LESSONS) {
    for (const item of lesson.vocabulary) {
      list.push({
        ...item,
        lessonId: lesson.id,
        level: lesson.level,
        lessonTitleEn: lesson.titleEn,
      });
    }
  }
  return list;
}

module.exports = {
  CEFR_LEVELS,
  ALL_LESSONS,
  QUICK_GRAMMAR_CHEATSHEET,
  LEVEL_CHEATSHEETS,
  PLACEMENT_QUESTIONS,
  getLessonById,
  getAllVocab,
};
