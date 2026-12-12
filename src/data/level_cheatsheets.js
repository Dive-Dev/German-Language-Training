const LEVEL_CHEATSHEETS = {
  A1: {
    level: 'A1',
    titleEn: 'A1 Quick-Start Cheat Sheet (Beginner)',
    titleDe: 'A1-Spickzettel: Grundlagen & erste Sätze',
    summaryEn: 'Everything needed to form correct A1 sentences fast: V2 word order, articles, present verbs, Accusative, modals & negation.',
    summaryDe: 'Alle wichtigen A1-Muster auf einen Blick: V2-Regel, Artikel, Präsens, Akkusativ, Modalverben und Verneinung.',
    sections: [
      {
        heading: '1. Word Order & Sentence Blueprints',
        rows: [
          ['Statement (V2)', '[Subject / Time] + [Conjugated Verb] + [Rest]', 'Heute lerne ich Deutsch.'],
          ['Yes/No Question (V1)', '[Verb] + [Subject] + [Rest]?', 'Sprechen Sie Englisch?'],
          ['W-Question', '[W-Word] + [Verb] + [Subject] + [Rest]?', 'Woher kommst du?'],
          ['Modal Bracket', '[Subject] + [Modal (Pos 2)] + [Rest] + [Infinitive]', 'Ich kann gut kochen.'],
          ['Separable Verb', '[Subject] + [Core Verb] + [Rest] + [Prefix]', 'Ich stehe um 7 Uhr auf.'],
        ],
      },
      {
        heading: '2. Noun Gender Shortcuts & Accusative (Only Masc Changes!)',
        rows: [
          ['Masculine (der)', '-er, -ig, -ling, days, months | Acc: der -> den / ein -> einen', 'Ich trinke den Kaffee.'],
          ['Feminine (die)', '-ung, -heit, -keit, -tion, -e | Acc: stays die / eine', 'Sie sucht eine Wohnung.'],
          ['Neuter (das)', '-chen, -lein, -ment, -um | Acc: stays das / ein', 'Er liest das Buch.'],
          ['Plural (die)', 'ALL plural nouns take "die" in Nom & Acc', 'Wir kaufen die Äpfel.'],
        ],
      },
      {
        heading: '3. Present Tense Endings & Negation',
        rows: [
          ['Regular Verb Endings', 'ich -e | du -st | er/sie/es -t | wir/sie/Sie -en | ihr -t', 'du lernst, wir lernen'],
          ['Modal Verbs (ich = er)', 'ich/er kann, muss, will, darf, soll, möchte', 'Er muss arbeiten.'],
          ['kein vs. nicht', 'kein = negates ein/no-article nouns | nicht = verbs/adjectives', 'Ich habe keine Zeit. / Nicht kalt.'],
          ['Answering Negative Qs', 'Use "Doch!" to say "Yes, I do!" against a negative', 'Kommst du nicht? — Doch!'],
        ],
      },
    ],
    quickTips: [
      'Pronunciation: "ei" sounds like "eye" (mein), "ie" sounds like "ee" (Sie).',
      'Always capitalize ALL nouns in German (der Tisch, die Zeit, das Wort).',
      'Accusative Prepositions (always Acc): bis, durch, für, gegen, ohne, um.',
    ],
  },

  A2: {
    level: 'A2',
    titleEn: 'A2 Elementary Cheat Sheet',
    titleDe: 'A2-Spickzettel: Perfekt, Dativ & Nebensätze',
    summaryEn: 'Master conversational past (Perfekt), Dative case & prepositions, two-way prepositions (Wo? vs. Wohin?), and Nebensatz word order.',
    summaryDe: 'Vergangenheit (Perfekt), Dativ, Wechselpräpositionen (Wo?/Wohin?) und Nebensätze kompakt erklärt.',
    sections: [
      {
        heading: '1. Perfekt (Conversational Past): haben vs. sein',
        rows: [
          ['With "haben" (~85%)', 'Transitive & static verbs: hat + ge-...-t / ge-...-en', 'Ich habe Pizza gekocht.'],
          ['With "sein" (~15%)', 'Movement A->B (gehen, fahren, fliegen) + state change + bleiben/sein', 'Wir sind nach Wien gefahren.'],
          ['No "ge-" Rule', 'Inseparable (be-, ver-, er-, ent-) & -ieren verbs drop ge-', 'besucht, verstanden, studiert'],
          ['Separable in Perfekt', '"ge" slips between prefix & stem', 'aufgestanden, eingekauft'],
        ],
      },
      {
        heading: '2. Dative Case (MR. M-R-M-N) & Two-Way Prepositions',
        rows: [
          ['Dative Articles', 'Masc: dem | Fem: der | Neut: dem | Plural: den (+ -n on noun)', 'mit dem Bus / mit den Kindern'],
          ['Dative Pronouns', 'mir, dir, ihm, ihr, ihm, uns, euch, ihnen, Ihnen', 'Kannst du mir helfen?'],
          ['Always-Dative Preps', 'aus, bei, mit, nach, seit, von, zu, gegenüber (+ contractions zum, zur, beim)', 'Ich gehe zur Arbeit.'],
          ['Wo? vs. Wohin?', 'Static (Wo?) -> Dative | Motion (Wohin?) -> Accusative', 'im Kino (Wo?) vs. ins Kino (Wohin?)'],
        ],
      },
      {
        heading: '3. Subordinate Clauses (weil, dass, wenn, obwohl) & Comparisons',
        rows: [
          ['Verb-Kicker Rule', 'weil, dass, wenn, obwohl, ob kick finite verb to END', '...weil ich Zeit habe.'],
          ['Verb, Verb Bridge', 'Starting with Nebensatz puts main verb right after comma', 'Wenn es regnet, nehme ich den Bus.'],
          ['denn vs. weil', '"denn" keeps V2 order; "weil" sends verb to end', '...denn es ist kalt.'],
          ['Comparisons', 'Equal: so + adj + wie | Comp: -er + als | Super: am ...-sten', 'besser als / am liebsten'],
        ],
      },
    ],
    quickTips: [
      'Body pain uses Dative + tut/tun weh: "Mir tut der Rücken weh."',
      'Reflexives: only ich (mich/mir) and du (dich/dir) differ between Acc & Dat; all others use sich/uns/euch.',
      '"seit" + Dative + Present tense expresses something still true now: "Ich wohne seit einem Jahr hier."',
    ],
  },

  B1: {
    level: 'B1',
    titleEn: 'B1 Intermediate Cheat Sheet',
    titleDe: 'B1-Spickzettel: Präteritum, Relativsätze, Konjunktiv II & Passiv',
    summaryEn: 'Independent user essentials: Präteritum, all-case Relative Clauses, Konjunktiv II politeness, um...zu, Genitive & Adjective Endings.',
    summaryDe: 'Alle zentralen B1-Strukturen: Präteritum, Relativsätze, Konjunktiv II, Infinitivsätze, Genitiv und Adjektivdeklination.',
    sections: [
      {
        heading: '1. Past Tenses & Relative Clauses',
        rows: [
          ['Präteritum (Spoken Core)', 'war, hatte, konnte, musste, wollte, durfte (ich = er/sie/es!)', 'Damals hatte ich viel Zeit.'],
          ['Plusquamperfekt', 'hatte/war + Partizip II (earlier past before nachdem)', 'Nachdem er gegessen hatte, ging er.'],
          ['als vs. wenn', 'als = single past event/stage | wenn = repeated or present/future', 'Als ich jung war...'],
          ['Relative Pronouns', 'Gender from noun BEFORE comma; Case from verb INSIDE clause (Dat Pl = denen; Gen = dessen/deren)', 'Die Leute, denen wir helfen...'],
        ],
      },
      {
        heading: '2. Konjunktiv II, Infinitive Clauses & Passive',
        rows: [
          ['Konjunktiv II Core', 'wäre, hätte, könnte, sollte, dürfte, müsste, würde + Infinitive', 'Könnten Sie mir helfen?'],
          ['um...zu vs. damit', 'Same subject -> um ... zu + Inf | Different subjects -> damit + Verb END', 'Ich übe, um besser zu werden.'],
          ['Separable + zu', '"zu" goes between prefix and stem', 'anzufangen, vorzubereiten'],
          ['Vorgangspassiv', 'Präsens: wird + P.II | Prät: wurde + P.II | Agent: von (person) / durch (means)', 'Das Haus wird gebaut.'],
        ],
      },
      {
        heading: '3. Genitive & Adjective Declension Shortcuts',
        rows: [
          ['Genitive Case', 'Masc/Neut: des/eines (+ -s/-es) | Fem/Pl: der/einer', 'Trotz des Regens, wegen der Arbeit'],
          ['Definite Adj (der/die/das)', '5 Nom/Acc singular spots take -e; everything else takes -en', 'der neue Plan / mit dem neuen Plan'],
          ['Indefinite Adj (ein/kein)', 'Shows gender when ein hides it (ein guter Plan / ein gutes Buch)', 'mit einem guten Plan (all Dat = -en!)'],
          ['Zero-Article Adj', 'Adjective carries the strong article ending itself', 'frisches Brot, kalter Kaffee'],
        ],
      },
    ],
    quickTips: [
      'Never use "würde" for sein/haben/modals in conditionals: say "Wenn ich Zeit hätte", NOT "würde haben".',
      'In ALL Dative and ALL Genitive forms with an article, the adjective ending is ALWAYS "-en".',
      'Opinion opener "Meiner Meinung nach" occupies Position 1, so the verb follows immediately: "Meiner Meinung nach ist das gut."',
    ],
  },

  B2: {
    level: 'B2',
    titleEn: 'B2 Upper-Intermediate Cheat Sheet',
    titleDe: 'B2-Spickzettel: Passiv-Varianten, Konnektoren & Konjunktiv I',
    summaryEn: 'Master Vorgangs- vs. Zustandspassiv, paired connectors (je...desto), Konjunktiv I news reporting, da-/wo- compounds & collocations.',
    summaryDe: 'Sicheres B2-Niveau: Passiv-Alternativen, zweiteilige Konnektoren, indirekte Rede und Nomen-Verb-Verbindungen.',
    sections: [
      {
        heading: '1. Passive Voice Matrix & Alternatives',
        rows: [
          ['Vorgangspassiv (Action)', 'wird geprüft | wurde geprüft | ist geprüft worden (NEVER geworden!)', 'Der Antrag ist genehmigt worden.'],
          ['Zustandspassiv (State)', 'ist / war + Partizip II (resulting condition)', 'Die Tür ist schon geschlossen.'],
          ['Alternative: sich lassen', 'Replaces "kann ... werden"', 'Das Problem lässt sich lösen.'],
          ['Alternative: sein + zu + Inf', 'Replaces "muss/kann ... werden"', 'Die Frist ist zu beachten.'],
        ],
      },
      {
        heading: '2. Paired Connectors & Reported Speech (Konjunktiv I)',
        rows: [
          ['je ... desto / umso', 'je-clause: verb at END | desto-clause: comparative + Verb POS 2', 'Je mehr du übst, desto besser sprichst du.'],
          ['Balanced Pairs', 'sowohl ... als auch | weder ... noch | zwar ..., aber | einerseits ... andererseits', 'Sowohl Zeit als auch Geduld.'],
          ['Konjunktiv I (News)', 'er sei, sie habe, es gebe, man könne (Past: sei/habe + P.II)', 'Sie sagte, der Plan sei gut.'],
          ['K.I -> K.II Fallback', 'If K.I matches Indikativ (e.g. "sie haben"), use Konjunktiv II ("sie hätten")', 'Sie sagten, sie hätten Zeit.'],
        ],
      },
      {
        heading: '3. Prepositional Verbs, da-/wo- & Collocations',
        rows: [
          ['Things vs. People', 'Thing: worauf? -> darauf | Person: auf wen? -> auf ihn', 'Worauf wartest du? — Auf das Paket.'],
          ['Clause Bridge (Korrelat)', 'da(r)+Prep introduces a dass/Infinitive clause', 'Ich freue mich darauf, dass du kommst.'],
          ['Nomen-Verb Collations', 'eine Entscheidung treffen | Wert legen auf | eine Rolle spielen', 'Wir treffen eine Entscheidung.'],
          ['Presumption (Futur II)', 'wird + Partizip II + haben/sein (guess about the past)', 'Er wird den Zug verpasst haben.'],
        ],
      },
    ],
    quickTips: [
      '"indem" expresses method ("by -ing"); "sodass" expresses result ("so that / consequently").',
      'Watch word formation clues: -los (-less), -bar (-able), zer- (break apart), miss- (wrongly).',
      'B2 Paragraph Rhythm: Thesis (These) -> Evidence (Beleg) -> Nuance/Counterpoint (Einschränkung).',
    ],
  },

  C1: {
    level: 'C1',
    titleEn: 'C1 Advanced Cheat Sheet',
    titleDe: 'C1-Spickzettel: Partizipialattribute, Nominalstil & Modalpartikeln',
    summaryEn: 'Decode dense academic & policy German: Participial Attributes, Gerundivs, Nominalstil, Funktionsverbgefüge, Modal Particles & Past Counterfactuals.',
    summaryDe: 'Akademisches und berufliches C1-Deutsch: Linksattribute, Gerundiv, Nominalisierung, Funktionsverbgefüge und Modalpartikeln.',
    sections: [
      {
        heading: '1. Participial Attributes & Gerundiv (Linksattribute)',
        rows: [
          ['Partizip I (Active)', 'Article + [Modifiers + Inf-d + Adj-Ending] + Noun', 'die weltweit wachsende Nachfrage'],
          ['Partizip II (Passive/Done)', 'Article + [Modifiers + Partizip II + Adj-Ending] + Noun', 'das gestern verabschiedete Gesetz'],
          ['Gerundiv (Modal Passive)', 'Article + [zu + Partizip I + Adj-Ending] + Noun (= must/can be done)', 'das zu lösende Problem / die einzuhaltende Frist'],
          ['Reading Hack', 'Jump to the final NOUN first, then read backwards to the participle', 'die [der Studie zugrundeliegenden] Daten'],
        ],
      },
      {
        heading: '2. Nominalstil <-> Verbalstil & Formal Prepositions',
        rows: [
          ['Causal', 'weil / da <-> wegen, aufgrund, infolge (+ Genitive)', 'Aufgrund des starken Regens...'],
          ['Concessive', 'obwohl <-> trotz, ungeachtet (+ Genitive)', 'Ungeachtet der Kritik...'],
          ['Conditional / Temporal', 'wenn <-> bei (+ Dat) | um...zu <-> zwecks (+ Gen)', 'Bei genauer Prüfung zeigt sich...'],
          ['Policy Prepositions', 'gemäß (+ Dat), vorbehaltlich (+ Gen), hinsichtlich (+ Gen), mangels (+ Gen)', 'Vorbehaltlich der Genehmigung...'],
        ],
      },
      {
        heading: '3. Funktionsverbgefüge, Particles & Past Konjunktiv II',
        rows: [
          ['Aspect Shift', 'in Kraft treten (begin) | in Gang setzen (cause) | zur Sprache kommen (passive)', 'Die Regel tritt in Kraft.'],
          ['Modal Particles', 'ja (surprise/shared) | doch mal (soften) | eben/halt (unchangeable) | eigentlich', 'Komm doch mal vorbei!'],
          ['Past Counterfactual', 'hätte/wäre + Partizip II | Double-infinitive Nebensatz puts hätte BEFORE both!', '...dass er hätte helfen können.'],
          ['C1 Connectors', 'es sei denn (unless, V2!) | wenngleich | insofern als | je nachdem, ob/wie', '...es sei denn, es regnet.'],
        ],
      },
    ],
    quickTips: [
      'Unstressed modal particles live in the Mittelfeld and NEVER stand alone in Position 1.',
      '"zufolge" (according to) stands AFTER a Dative noun: "einem Bericht zufolge".',
      '"zu kurz greifen" is a crisp C1 critique idiom meaning "to fall short / oversimplify".',
    ],
  },

  C2: {
    level: 'C2',
    titleEn: 'C2 Mastery Cheat Sheet',
    titleDe: 'C2-Spickzettel: Subjektive Modalverben, Rhetorik & Stilregister',
    summaryEn: 'Near-native precision: epistemic modal certainty scales, unintroduced conditionals, Vorfeld-es, Genitive verbs, subtle false friends & idioms.',
    summaryDe: 'C2-Feinheiten: Subjektive Modalverben, uneingeleitete Bedingungssätze, Vorfeld-es, Genitivverben und Stilistik.',
    sections: [
      {
        heading: '1. Epistemic (Subjective) Modal Verbs & Certainty Scale',
        rows: [
          ['muss (~95–100% sure)', 'Strong logical inference (Past: muss + Infinitiv II)', 'Sie muss das übersehen haben.'],
          ['dürfte (~80% likely)', 'Polite, well-founded probability', 'Die Reform dürfte Wirkung zeigen.'],
          ['könnte / mag (~50%)', 'Possibility or rhetorical concession', 'Das mag zwar stimmen, aber...'],
          ['soll (Hearsay)', 'Reported by others / rumor', 'Er soll sehr erfahren sein.'],
          ['will (Skeptical claim)', 'Subject claims about themselves; speaker doubts it', 'Er will nichts gewusst haben.'],
        ],
      },
      {
        heading: '2. Literary Syntax, Vorfeld-es & Genitive Verbs',
        rows: [
          ['Verb-First Conditional', 'Omit "wenn" -> start with Sollte / Hätte / Wäre', 'Sollte es Fragen geben, melden Sie sich.'],
          ['Concessive Subjunctive', 'Mag ... auch noch so ... | Sei es ..., sei es ...', 'Mag es auch komplex erscheinen...'],
          ['Vorfeld-es & Agreement', 'Placeholder "es" in Pos 1; verb agrees with REAL plural subject!', 'Es zeichnen sich neue Trends ab.'],
          ['Genitive Verbs', 'bedürfen, entbehren, gedenken, sich bedienen, sich bewusst sein (+ Gen)', 'Das bedarf einer Prüfung.'],
        ],
      },
      {
        heading: '3. Subtle False Friends, Registers & Rhetoric',
        rows: [
          ['scheinbar vs. anscheinend', 'scheinbar = deceptive/merely seeming | anscheinend = apparently true', 'scheinbar leicht, aber knifflig'],
          ['Precision Traps', 'aktuell (current) | eventuell (possibly) | prägnant (concise) | seriös (reputable)', 'Eine prägnante Zusammenfassung.'],
          ['Litotes (Understatement)', 'nicht unerheblich, keineswegs abwegig (understated emphasis)', 'nicht unerhebliche Vorteile'],
          ['Idiomatic Polish', 'auf den Punkt bringen | auf die lange Bank schieben | Abhilfe schaffen', 'Das liegt auf der Hand.'],
        ],
      },
    ],
    quickTips: [
      'Test a Vorfeld-"es" by moving an adverb into Position 1—the "es" disappears completely ("Heute herrscht Einigkeit").',
      'Ausklammerung moves heavy comparisons/phrases after the closing verb bracket for cleaner cadence.',
      '"Mit Verlaub, ..." lets you challenge an argument sharply while keeping diplomatic poise.',
    ],
  },
};

module.exports = { LEVEL_CHEATSHEETS };
