export const EXAM_PREP_DATA = {
  A1: {
    level: 'A1',
    exams: ['Goethe-Zertifikat A1: Start Deutsch 1', 'telc Deutsch A1', 'ÖSD Zertifikat A1'],
    passRule: '60 / 100 points overall (at least 60% in combined sections; no zero-score module).',
    modules: [
      { skill: 'Hören (Listening)', duration: '20 min', task: '3 parts: short everyday dialogues, public announcements (train/supermarket), phone messages.' },
      { skill: 'Lesen (Reading)', duration: '25 min', task: '3 parts: short emails/notes, classified ads/websites, public signs & notices.' },
      { skill: 'Schreiben (Writing)', duration: '20 min', task: 'Part 1: Fill out a registration/hotel form (5 fields). Part 2: Short informal/semi-formal message (~30 words).' },
      { skill: 'Sprechen (Speaking)', duration: '15 min (group)', task: 'Part 1: Introduce yourself + spell a word + say a number. Part 2: Ask/answer questions using word cards. Part 3: Make requests with picture cards.' },
    ],
    reading: {
      title: 'Lesen Teil 2 — Wohnungsanzeige / Hotel-Nachricht (Authentic A1 Style)',
      passageDe: `Liebe Frau Weber,
vielen Dank für Ihre Reservierung im Hotel "Sonnenblick" in München.
Ihr Einzelzimmer ist vom 14. bis 17. Mai für Sie frei. Das Zimmer kostet 75 Euro pro Nacht inklusive Frühstück.
Das Frühstück gibt es von 7:00 bis 10:00 Uhr im Erdgeschoss.
Bitte bringen Sie Ihren Ausweis mit. Der Check-in ist ab 14:00 Uhr möglich. Wenn Sie nach 20:00 Uhr ankommen, rufen Sie uns bitte vorher an: 089 445566.
Mit freundlichen Grüßen
Ihr Hotel-Team`,
      passageEn: `Dear Ms. Weber, thank you for your reservation at Hotel "Sonnenblick" in Munich. Your single room is available from May 14 to 17. The room costs 75 euros per night including breakfast. Breakfast is served from 7:00 to 10:00 a.m. on the ground floor. Please bring your ID. Check-in is possible from 2:00 p.m. If you arrive after 8:00 p.m., please call us beforehand: 089 445566. Kind regards, Your Hotel Team`,
      questions: [
        {
          id: 'a1-ex-q1',
          promptDe: 'Frau Weber muss das Frühstück extra bezahlen.',
          promptEn: 'Ms. Weber has to pay extra for breakfast.',
          options: ['Richtig (True)', 'Falsch (False)'],
          correctIndex: 1,
          expDe: 'Im Text steht: "75 Euro pro Nacht inklusive Frühstück."',
          expEn: 'The text states: "75 euros per night including breakfast" (inklusive = included).',
        },
        {
          id: 'a1-ex-q2',
          promptDe: 'Wann kann Frau Weber ins Zimmer gehen?',
          promptEn: 'When can Ms. Weber check into her room?',
          options: ['Ab 7:00 Uhr', 'Ab 14:00 Uhr', 'Erst nach 20:00 Uhr'],
          correctIndex: 1,
          expDe: '"Der Check-in ist ab 14:00 Uhr möglich."',
          expEn: 'Check-in starts at 14:00 (2:00 p.m.). 7:00 is breakfast; 20:00 is late-arrival call time.',
        },
        {
          id: 'a1-ex-q3',
          promptDe: 'Was soll Frau Weber bei später Ankunft (21:00 Uhr) tun?',
          promptEn: 'What should Ms. Weber do if she arrives late (9:00 p.m.)?',
          options: ['Eine E-Mail schreiben', 'Im Erdgeschoss warten', 'Vorher im Hotel anrufen'],
          correctIndex: 2,
          expDe: '"Wenn Sie nach 20:00 Uhr ankommen, rufen Sie uns bitte vorher an."',
          expEn: 'She must call the hotel beforehand ("vorher anrufen").',
        },
      ],
    },
    writing: {
      promptDe: 'Schreiben Teil 2: Sie möchten am Samstag nach Berlin fahren. Schreiben Sie eine kurze E-Mail an Ihren Freund Lukas: (1) Wann fahren Sie? (2) Wie fahren Sie? (3) Fragen Sie: Hat Lukas Zeit für ein Treffen?',
      promptEn: 'You want to travel to Berlin on Saturday. Write a short email (~30 words) to your friend Lukas covering all 3 bullet points.',
      modelDe: `Lieber Lukas,
am Samstag fahre ich nach Berlin! Mein Zug kommt um 11:30 Uhr am Hauptbahnhof an. Hast du am Samstagnachmittag Zeit? Wir können zusammen einen Kaffee trinken.
Bis bald!
Alex`,
      modelEn: `Dear Lukas, on Saturday I am going to Berlin! My train arrives at 11:30 a.m. at the main station. Do you have time on Saturday afternoon? We can drink a coffee together. See you soon! Alex`,
      redemittel: [
        'Lieber [Name], / Liebe [Name], (informal) | Sehr geehrte(r) Frau/Herr [Name], (formal)',
        'Ich möchte am Samstag ... / Ich fahre mit dem Zug / Bus.',
        'Hast du am ... Zeit? / Können wir uns treffen?',
        'Viele Grüße / Bis bald! (informal) | Mit freundlichen Grüßen (formal)',
      ],
    },
    speaking: {
      taskDe: 'Teil 1 (Vorstellung) + Teil 2 (Bitten formulieren): Stellen Sie sich kurz vor und bitten Sie Ihren Partner um ein Glas Wasser oder ein Buchstabieren.',
      taskEn: 'Introduce yourself (Name, Alter, Land, Wohnort, Sprachen, Beruf, Hobby) and practice polite requests with "Bitte".',
      modelDe: `Hallo! Ich heiße Maya Lin. Ich bin 26 Jahre alt und komme aus Indien. Ich wohne jetzt in Bengaluru und lerne Deutsch. Meine Hobbys sind Lesen und Musik. — Entschuldigung, können Sie mir bitte ein Glas Wasser geben?`,
      modelEn: `Hello! My name is Maya Lin. I am 26 years old and come from India. I live in Bengaluru now and am learning German. My hobbies are reading and music. — Excuse me, can you please give me a glass of water?`,
      tips: [
        'Always address ALL 3 bullet points in Schreiben Teil 2—missing 1 bullet costs up to 3 points.',
        'Learn German numbers (13 vs 30, 14 vs 40) and the alphabet for Sprechen Teil 1 spelling.',
        'Match greeting & closing tone: "Lieber/Liebe + Du" vs. "Sehr geehrte(r) + Sie".',
      ],
    },
  },
  A2: {
    level: 'A2',
    exams: ['Goethe-Zertifikat A2', 'telc Deutsch A2', 'ÖSD Zertifikat A2'],
    passRule: '60% overall (Goethe: 60/100; telc: 60% written + 60% oral).',
    modules: [
      { skill: 'Lesen (Reading)', duration: '30 min', task: '4 parts: magazine/blog texts, department store directory, newspaper articles, classified ads.' },
      { skill: 'Hören (Listening)', duration: '30 min', task: '4 parts: radio announcements, everyday conversations, interviews, voicemails.' },
      { skill: 'Schreiben (Writing)', duration: '30 min', task: 'Part 1: Short SMS/chat (~25 words). Part 2: Semi-formal email (~35–45 words, e.g., apology/invitation).' },
      { skill: 'Sprechen (Speaking)', duration: '15 min (pair)', task: 'Part 1: Ask & answer personal questions (4 cards). Part 2: Monologue about yourself/weekend. Part 3: Plan an activity together.' },
    ],
    reading: {
      title: 'Lesen — Einladung zum Sprachcafé (Authentic A2 Style)',
      passageDe: `Neues Sprachcafé in der Stadtbibliothek!
Jeden Donnerstag von 17:00 bis 19:00 Uhr treffen sich Menschen aus vielen Ländern im Lesecafé (2. Stock).
Sie können dort kostenlos Deutsch sprechen, neue Leute kennenlernen und Spiele spielen. Kaffee und Tee kosten nur 1 Euro.
Man muss sich nicht anmelden—kommen Sie einfach vorbei! Für Kinder gibt es leider keine Betreuung.`,
      passageEn: `New Language Café at the City Library! Every Thursday from 5:00 to 7:00 p.m., people from many countries meet in the reading café (2nd floor). You can speak German there for free, meet new people, and play games. Coffee and tea cost only 1 euro. You do not have to register—just drop by! Unfortunately, there is no childcare for children.`,
      questions: [
        {
          id: 'a2-ex-q1',
          promptDe: 'Wie viel kostet die Teilnahme am Sprachcafé?',
          promptEn: 'How much does participating in the language café cost?',
          options: ['1 Euro', 'Nichts (kostenlos)', 'Man muss ein Ticket kaufen'],
          correctIndex: 1,
          expDe: '"Sie können dort kostenlos Deutsch sprechen." Nur Kaffee und Tee kosten 1 Euro.',
          expEn: 'Participation is free ("kostenlos"); only coffee and tea cost 1 euro.',
        },
        {
          id: 'a2-ex-q2',
          promptDe: 'Muss man sich vorher anmelden?',
          promptEn: 'Do you have to register in advance?',
          options: ['Ja, per E-Mail', 'Nein, man kann einfach kommen', 'Nur am Donnerstag'],
          correctIndex: 1,
          expDe: '"Man muss sich nicht anmelden—kommen Sie einfach vorbei!"',
          expEn: '"Man muss sich nicht anmelden" = you do not have to register.',
        },
        {
          id: 'a2-ex-q3',
          promptDe: 'Für wen ist das Sprachcafé NICHT geeignet, wenn man niemanden zu Hause hat?',
          promptEn: 'What is NOT available at the café?',
          options: ['Getränke', 'Kinderbetreuung', 'Spiele'],
          correctIndex: 1,
          expDe: '"Für Kinder gibt es leider keine Betreuung."',
          expEn: 'There is no childcare ("keine Betreuung") for children.',
        },
      ],
    },
    writing: {
      promptDe: 'Schreiben Teil 2: Sie können morgen nicht zum Deutschkurs kommen. Schreiben Sie Ihrer Lehrerin Frau Becker: (1) Warum kommen Sie nicht? (2) Was machen Sie stattdessen? (3) Fragen Sie nach den Hausaufgaben.',
      promptEn: 'Write a ~40-word email to your teacher Frau Becker explaining why you cannot attend class tomorrow and asking for homework.',
      modelDe: `Sehr geehrte Frau Becker,
leider kann ich morgen nicht zum Deutschkurs kommen, weil ich einen Arzttermin habe. Am Nachmittag lerne ich aber zu Hause mit dem Kursbuch. Könnten Sie mir bitte die Hausaufgaben schicken?
Vielen Dank und freundliche Grüße
Jonas Weber`,
      modelEn: `Dear Ms. Becker, unfortunately I cannot come to German class tomorrow because I have a doctor's appointment. In the afternoon I will study at home with the coursebook. Could you please send me the homework? Many thanks and kind regards, Jonas Weber`,
      redemittel: [
        'Leider kann ich morgen nicht ..., weil ich ... habe/muss. (Verb at the end after "weil"!)',
        'Könnten Sie mir bitte ... schicken / sagen?',
        'Wollen wir am Samstag ... machen? (for Sprechen Teil 3 planning)',
        'Das passt mir gut! / Tut mir leid, da habe ich leider keine Zeit.',
      ],
    },
    speaking: {
      taskDe: 'Teil 3 (Gemeinsam planen): Planen Sie mit Ihrem Partner eine Geburtstagsfeier am Wochenende (Wann? Wo? Essen/Trinken? Geschenk?).',
      taskEn: 'Collaboratively plan a weekend birthday party using suggestions and polite agreement/disagreement.',
      modelDe: `Wollen wir am Samstag um 18 Uhr die Party machen? — Samstag passt mir gut! Sollen wir Pizza bestellen? — Gute Idee, und ich bringe Getränke mit. Was schenken wir ihm? — Vielleicht ein Buch auf Deutsch!`,
      modelEn: `Shall we have the party on Saturday at 6 p.m.? — Saturday suits me well! Should we order pizza? — Good idea, and I will bring drinks. What should we gift him? — Maybe a book in German!`,
      tips: [
        'Use Perfekt (habe gemacht, bin gefahren) cleanly when talking about past weekends in Sprechen Teil 2.',
        'In Lesen, watch out for negations like "nicht", "kein-", "leider nicht", and "erst ab".',
        'Use connectors "weil" and "deshalb" in Schreiben Teil 2 to show A2 sentence variety.',
      ],
    },
  },
  B1: {
    level: 'B1',
    exams: ['Goethe-Zertifikat B1', 'telc Deutsch B1 (ZD)', 'DTZ (Deutsch-Test für Zuwanderer)'],
    passRule: '60% in each module (Goethe B1 allows passing individual modules separately; telc B1 requires 180/300 total).',
    modules: [
      { skill: 'Lesen (Reading)', duration: '65 min (Goethe) / 90 min (telc w/ Sprachbausteine)', task: '5 parts: blog posts, news reports, classified ads, reader comments (Ja/Nein), formal rules. telc also tests Sprachbausteine (grammar gap-fill).' },
      { skill: 'Hören (Listening)', duration: '40 min', task: '4 parts: announcements, guided tours, radio interviews, panel discussions.' },
      { skill: 'Schreiben (Writing)', duration: '60 min', task: 'Part 1: Personal email (~80 words). Part 2: Forum/opinion post (~80 words). Part 3: Short formal apology/request (~40 words).' },
      { skill: 'Sprechen (Speaking)', duration: '15 min (pair)', task: 'Part 1: Plan something together. Part 2: Present a topic (~3–4 min with 4 slides/points). Part 3: Give feedback & ask follow-up questions.' },
    ],
    reading: {
      title: 'Lesen — Homeoffice vs. Büro (Authentic B1 Style)',
      passageDe: `Immer mehr Unternehmen in Deutschland erlauben ihren Mitarbeiterinnen und Mitarbeitern, zwei bis drei Tage pro Woche von zu Hause aus zu arbeiten. Eine aktuelle Umfrage zeigt, dass 68 Prozent der Befragten diese Flexibilität sehr schätzen, weil sie Zeit beim Pendeln sparen.
Allerdings berichten manche Berufseinsteiger, dass ihnen im Homeoffice der direkte Austausch mit erfahrenen Kolleginnen und Kollegen fehlt. Deshalb führen viele Firmen nun feste "Team-Tage" im Büro ein, an denen sich alle persönlich treffen.`,
      passageEn: `More and more companies in Germany allow their employees to work from home two to three days a week. A recent survey shows that 68% of respondents appreciate this flexibility because they save commuting time. However, some career starters report that they miss direct exchange with experienced colleagues when working from home. Therefore, many companies are now introducing fixed "team days" in the office where everyone meets in person.`,
      questions: [
        {
          id: 'b1-ex-q1',
          promptDe: 'Warum finden viele Beschäftigte Homeoffice positiv?',
          promptEn: 'Why do many employees view working from home positively?',
          options: [
            'Sie verdienen dadurch mehr Geld.',
            'Sie müssen weniger Zeit für den Arbeitsweg aufwenden.',
            'Sie haben keine festen Arbeitszeiten mehr.',
          ],
          correctIndex: 1,
          expDe: '"weil sie Zeit beim Pendeln sparen" = weniger Zeit für den Arbeitsweg.',
          expEn: '"Zeit beim Pendeln sparen" means saving time commuting.',
        },
        {
          id: 'b1-ex-q2',
          promptDe: 'Welches Problem haben manche Berufseinsteiger im Homeoffice?',
          promptEn: 'What problem do some career starters have in home office?',
          options: [
            'Der Computer zu Hause ist zu langsam.',
            'Ihnen fehlt der persönliche Kontakt zu erfahrenen Kollegen.',
            'Sie dürfen nicht ins Büro kommen.',
          ],
          correctIndex: 1,
          expDe: '"dass ihnen im Homeoffice der direkte Austausch mit erfahrenen Kolleginnen und Kollegen fehlt."',
          expEn: 'They miss direct exchange with experienced colleagues.',
        },
        {
          id: 'b1-ex-q3',
          promptDe: 'Wie reagieren viele Firmen auf dieses Problem?',
          promptEn: 'How are many companies reacting to this problem?',
          options: [
            'Sie verbieten Homeoffice komplett.',
            'Sie führen bestimmte Tage ein, an denen alle im Büro zusammenkommen.',
            'Sie stellen nur noch erfahrene Mitarbeiter ein.',
          ],
          correctIndex: 1,
          expDe: '"Deshalb führen viele Firmen nun feste Team-Tage im Büro ein."',
          expEn: 'They introduce fixed "team days" in the office so everyone meets in person.',
        },
      ],
    },
    writing: {
      promptDe: 'Schreiben Teil 2 (Meinungsäußerung / Forum): Thema "Sollte man in der Stadt das Auto verbieten?" Schreiben Sie ca. 80 Wörter mit Ihrer Meinung und einem Beispiel.',
      promptEn: 'Write a ~80-word forum opinion post on whether cars should be banned in city centers.',
      modelDe: `Meiner Meinung nach sollten Autos in der Innenstadt stark reduziert, aber nicht komplett verboten werden. Einerseits wäre die Luft viel sauberer und es gäbe weniger Lärm für Fußgänger und Radfahrer. Andererseits sind ältere Menschen oder Lieferanten oft auf ein Auto angewiesen. Deshalb finde ich es am besten, den öffentlichen Nahverkehr günstiger zu machen und autofreie Zonen einzurichten.`,
      modelEn: `In my opinion, cars in city centers should be strongly reduced, though not completely banned. On the one hand, the air would be much cleaner and there would be less noise for pedestrians and cyclists. On the other hand, older people or delivery drivers often depend on a car. Therefore, I think it is best to make public transit cheaper and create car-free zones.`,
      redemittel: [
        'Meiner Meinung nach ... / Ich bin der Ansicht, dass ...',
        'Einerseits ... / Andererseits ...',
        'Aus diesem Grund / Deshalb finde ich, dass ...',
        'In meinem Heimatland ist das ähnlich / ganz anders.',
      ],
    },
    speaking: {
      taskDe: 'Teil 2 (Präsentation): Präsentieren Sie ein Thema in 4 Schritten: (1) Einleitung, (2) Persönliche Erfahrung, (3) Vor- und Nachteile, (4) Fazit & Dank.',
      taskEn: 'Structure a 3-minute B1 presentation cleanly using signposting phrases.',
      modelDe: `Heute möchte ich über das Thema "Online-Lernen" sprechen. Zuerst erzähle ich von meinen eigenen Erfahrungen, dann nenne ich Vor- und Nachteile und komme zum Schluss. Ein großer Vorteil ist die Flexibilität, aber ein Nachteil ist der fehlende persönliche Kontakt. Zusammenfassend finde ich eine Kombination am besten. Vielen Dank für Ihre Aufmerksamkeit!`,
      modelEn: `Today I would like to speak about "Online Learning". First I will share my own experience, then mention advantages and disadvantages, and finally conclude. A big advantage is flexibility, while a disadvantage is the lack of personal contact. In summary, I find a combination best. Thank you for your attention!`,
      tips: [
        'For telc B1 Sprachbausteine, review prepositions + cases, Nebensatz connectors (obwohl, während, damit), and adjective endings.',
        'In Sprechen Teil 2, never memorize a stiff script—use natural signposting ("Zuerst...", "Außerdem...", "Zum Schluss...").',
        'In Schreiben, leave 5 minutes at the end to check verb-final position in "weil/dass/obwohl" clauses.',
      ],
    },
  },
  B2: {
    level: 'B2',
    exams: ['Goethe-Zertifikat B2', 'telc Deutsch B2', 'telc Deutsch B2 Beruf', 'TestDaF (TDN 3–4)'],
    passRule: '60% per module (Goethe B2: 60/100 per skill; telc B2: 180/300 total across written & oral).',
    modules: [
      { skill: 'Lesen (Reading)', duration: '65 min (Goethe) / 90 min (telc)', task: 'Opinion matching, magazine gap-fill (sentences), detailed comprehension, and Sprachbausteine (telc).' },
      { skill: 'Hören (Listening)', duration: '40 min', task: 'Radio reports, academic/workplace interviews, multi-speaker discussions.' },
      { skill: 'Schreiben (Writing)', duration: '75 min (Goethe) / 30 min (telc)', task: 'Goethe: Forum essay (150 words) + Formal email (100 words). telc: Formal Beschwerde (complaint) or Informationsanfrage.' },
      { skill: 'Sprechen (Speaking)', duration: '15 min (pair)', task: 'Part 1: Structured 4-minute presentation on a societal topic. Part 2: Debate/pro-contra discussion.' },
    ],
    reading: {
      title: 'Lesen — Künstliche Intelligenz in der Weiterbildung (B2 Style)',
      passageDe: `Während digitale Lernplattformen früher vor allem statische Übungen anboten, passen moderne Systeme heute Aufgaben automatisch an das individuelle Tempo der Lernenden an. Bildungsexperten betonen jedoch, dass Algorithmen zwar Fehler zuverlässig erkennen, aber weder kulturelle Nuancen noch echte Gesprächsdynamik vollständig ersetzen können. Entscheidend bleibt daher, technische Hilfsmittel gezielt mit menschlichem Feedback zu verknüpfen.`,
      passageEn: `Whereas digital learning platforms used to offer mainly static exercises, modern systems today automatically adapt tasks to learners' individual pace. Education experts emphasize, however, that while algorithms reliably detect errors, they can replace neither cultural nuances nor real conversational dynamics. What remains decisive, therefore, is deliberately combining technical tools with human feedback.`,
      questions: [
        {
          id: 'b2-ex-q1',
          promptDe: 'Was unterscheidet moderne Lernplattformen von älteren Systemen?',
          promptEn: 'What distinguishes modern learning platforms from older systems?',
          options: [
            'Sie verzichten komplett auf Übungen.',
            'Sie passen das Lerntempo flexibel an die Nutzer an.',
            'Sie ersetzen Lehrkräfte vollständig.',
          ],
          correctIndex: 1,
          expDe: '"passen moderne Systeme heute Aufgaben automatisch an das individuelle Tempo der Lernenden an."',
          expEn: 'Modern systems adapt tasks to the learner’s individual pace.',
        },
        {
          id: 'b2-ex-q2',
          promptDe: 'Welche Grenze sehen Bildungsexperten bei Algorithmen?',
          promptEn: 'What limitation do education experts see in algorithms?',
          options: [
            'Sie können Fehler nicht erkennen.',
            'Sie sind für Anfänger ungeeignet.',
            'Sie können kulturelle Feinheiten und echte Gespräche nicht voll ersetzen.',
          ],
          correctIndex: 2,
          expDe: '"dass Algorithmen ... weder kulturelle Nuancen noch echte Gesprächsdynamik vollständig ersetzen können."',
          expEn: 'Algorithms cannot fully replace cultural nuances or real conversational dynamics.',
        },
        {
          id: 'b2-ex-q3',
          promptDe: 'Welche Empfehlung gibt der Text abschließend?',
          promptEn: 'What recommendation does the text give at the end?',
          options: [
            'Technik mit menschlicher Rückmeldung kombinieren.',
            'Nur noch offline lernen.',
            'Ausschließlich Algorithmen nutzen.',
          ],
          correctIndex: 0,
          expDe: '"technische Hilfsmittel gezielt mit menschlichem Feedback zu verknüpfen."',
          expEn: 'Combine technical tools purposefully with human feedback.',
        },
      ],
    },
    writing: {
      promptDe: 'telc B2 Beschwerde (Complaint): Sie haben einen teuren Online-Sprachkurs gebucht, aber die Plattform stürzt ständig ab und der Support antwortet nicht. Schreiben Sie eine formelle Beschwerde (~150 Wörter).',
      promptEn: 'Write a formal B2 complaint email demanding either a technical fix within 7 days or a partial refund.',
      modelDe: `Sehr geehrte Damen und Herren,
vor zwei Wochen habe ich Ihren B2-Intensivkurs gebucht, da mich Ihr Angebot aufgrund der versprochenen Live-Übungen überzeugt hat. Leider entspricht der Kurs überhaupt nicht meinen Erwartungen. Die Plattform stürzt regelmäßig ab, sodass ich wichtige Übungen nicht abschließen kann. Zudem habe ich auf meine zwei E-Mails an den Kundenservice bislang keine Antwort erhalten.
Ich bitte Sie daher, die technischen Probleme innerhalb von sieben Tagen zu beheben oder mir einen angemessenen Teil der Kursgebühr zu erstatten. Sollte ich bis zum 20. Mai keine Rückmeldung erhalten, sehe ich mich gezwungen, den Vertrag zu kündigen.
Mit freundlichen Grüßen
Maya Lin`,
      modelEn: `Dear Sir or Madam, two weeks ago I booked your B2 intensive course because your offer convinced me due to the promised live exercises. Unfortunately, the course does not meet my expectations at all. The platform crashes regularly, so I cannot complete important exercises. Furthermore, I have not yet received a response to my two emails to customer service. I therefore ask you to resolve the technical issues within seven days or refund an appropriate portion of the course fee. Should I not receive a response by May 20, I will see myself forced to cancel the contract. Yours faithfully, Maya Lin`,
      redemittel: [
        'Leider entspricht [das Angebot] nicht meinen Erwartungen.',
        'Zudem / Darüber hinaus musste ich feststellen, dass ...',
        'Ich fordere Sie daher auf, ... innerhalb von [Frist] zu beheben / zu erstatten.',
        'Sollte ich bis zum [Datum] nichts von Ihnen hören, behalte ich mir vor, ...',
      ],
    },
    speaking: {
      taskDe: 'Teil 2 (Diskussion): Diskutieren Sie das Thema "Studiengebühren abschaffen oder beibehalten?" — reagieren Sie aktiv auf Gegenargumente.',
      taskEn: 'Practice a B2 pro/contra debate with concessions ("Zwar..., aber...") and polite interruption.',
      modelDe: `Zwar verstehe ich Ihr Argument, dass Universitäten mehr Geld brauchen, aber hohe Gebühren würden sozial schwächere Studierende benachteiligen. Aus meiner Sicht wäre es sinnvoller, die Finanzierung über Steuern zu sichern.`,
      modelEn: `While I understand your argument that universities need more funding, high fees would disadvantage students from lower-income backgrounds. From my perspective, it would make more sense to secure funding through taxes.`,
      tips: [
        'Use double connectors ("sowohl ... als auch", "weder ... noch", "zwar ... aber", "je ... desto")—examiners actively look for them at B2.',
        'In Goethe B2 Schreiben Teil 1, address all 4 points and clearly state your position in the opening sentence.',
        'Practice Nominalstil (e.g., "aufgrund der Verspätung" instead of only "weil es verspätet war").',
      ],
    },
  },
  C1: {
    level: 'C1',
    exams: ['Goethe-Zertifikat C1', 'telc Deutsch C1 Hochschule', 'TestDaF (TDN 4–5)', 'DSH-2 / DSH-3'],
    passRule: 'Goethe C1: 60% per module; telc C1 Hochschule: 60% written + 60% oral (university admission standard).',
    modules: [
      { skill: 'Lesen (Reading)', duration: '70 min (Goethe) / 90 min (telc)', task: 'Academic/scientific texts, text reconstruction (paragraph insertion), nuanced inference, and complex Sprachbausteine.' },
      { skill: 'Hören (Listening)', duration: '40 min', task: 'University lectures, expert debates, implicit speaker attitudes and irony.' },
      { skill: 'Schreiben (Writing)', duration: '75 min (Goethe) / 70 min (telc)', task: 'Structured argumentative essay (Erörterung, ~250–350 words) + summary/graph description (TestDaF/Goethe).' },
      { skill: 'Sprechen (Speaking)', duration: '15–20 min', task: 'Academic/professional presentation (5 min) + spontaneous Q&A and joint problem-solving.' },
    ],
    reading: {
      title: 'Lesen — Stadtplanung und Klimaanpassung (C1 Academic Style)',
      passageDe: `Angesichts zunehmender Hitzewellen stehen europäische Großstädte vor der Herausforderung, versiegelte Flächen konsequent zu entsiegeln und Frischluftschneisen freizuhalten. Während kurzfristige Maßnahmen wie mobile Trinkwasserbrunnen rasch umsetzbar sind, erfordert eine nachhaltige Umgestaltung der Verkehrsinfrastruktur sowohl erhebliche Investitionen als auch die langfristige Akzeptanz der Bevölkerung.`,
      passageEn: `In view of increasing heatwaves, major European cities face the challenge of consistently unsealing paved surfaces and keeping fresh-air corridors clear. While short-term measures such as mobile drinking-water fountains can be implemented rapidly, a sustainable redesign of transport infrastructure requires both substantial investment and long-term public acceptance.`,
      questions: [
        {
          id: 'c1-ex-q1',
          promptDe: 'Welche Aussage gibt die Kernaussage des Textes zutreffend wieder?',
          promptEn: 'Which statement accurately reflects the core message of the text?',
          options: [
            'Kurzfristige Maßnahmen machen Infrastrukturprojekte überflüssig.',
            'Nachhaltige Stadtumbauten verlangen neben Kapital auch gesellschaftliche Zustimmung.',
            'Trinkwasserbrunnen sind teurer als Verkehrsreformen.',
          ],
          correctIndex: 1,
          expDe: '"erfordert eine nachhaltige Umgestaltung ... sowohl erhebliche Investitionen als auch die langfristige Akzeptanz der Bevölkerung."',
          expEn: 'Sustainable redesign requires both substantial investment and long-term public acceptance.',
        },
        {
          id: 'c1-ex-q2',
          promptDe: 'Welcher grammatische Ausdruck hat die gleiche Bedeutung wie "Angesichts zunehmender Hitzewellen"?',
          promptEn: 'Which expression is synonymous with "Angesichts zunehmender Hitzewellen"?',
          options: [
            'Trotz zunehmender Hitzewellen',
            'Da Hitzewellen häufiger werden',
            'Ohne Hitzewellen zu berücksichtigen',
          ],
          correctIndex: 1,
          expDe: '"Angesichts + Genitiv" drückt einen Grund / eine Ausgangslage aus ("in view of / because").',
          expEn: '"Angesichts" + genitive expresses a reason/context ("given that / because").',
        },
      ],
    },
    writing: {
      promptDe: 'Erörterung (C1 Hochschule): "Sollten wissenschaftliche Publikationen weltweit kostenlos zugänglich (Open Access) sein?" Skizzieren Sie Pro- und Kontra-Argumente und ziehen Sie ein differenziertes Fazit.',
      promptEn: 'Write a nuanced C1 academic argument weighing Open Access publishing.',
      modelDe: `In der gegenwärtigen Wissenschaftsdebatte gewinnt die Frage nach einem freien Zugang zu Forschungsergebnissen zunehmend an Bedeutung. Befürworter argumentieren zu Recht, dass öffentlich finanzierte Forschung auch der Allgemeinheit ohne Bezahlschranken zur Verfügung stehen sollte. Demgegenüber weisen Kritiker darauf hin, dass hochwertige Begutachtungsprozesse (Peer-Review) erhebliche redaktionelle Kosten verursachen, die gedeckt werden müssen. Abschließend lässt sich festhalten, dass ein Modell mit institutioneller Förderung den besten Kompromiss zwischen Qualitätssicherung und Chancengleichheit darstellt.`,
      modelEn: `In the current academic debate, the question of free access to research findings is gaining increasing importance. Proponents rightly argue that publicly funded research should also be available to the general public without paywalls. By contrast, critics point out that high-quality peer-review processes incur considerable editorial costs that must be covered. In conclusion, a model with institutional funding represents the best compromise between quality assurance and equal opportunity.`,
      redemittel: [
        'In der gegenwärtigen Debatte um ... steht die Frage im Mittelpunkt, inwiefern ...',
        'Befürworter führen ins Feld, dass ... / Demgegenüber wird eingewandt, dass ...',
        'Es lässt sich nicht von der Hand weisen, dass ...',
        'Abschließend lässt sich festhalten / bilanzieren, dass ...',
      ],
    },
    speaking: {
      taskDe: 'Kurzpräsentation (C1): Strukturiert eine These verteidigen, auf kritische Rückfragen mit Konjunktiv I/II und differenzierten Einschränkungen reagieren.',
      taskEn: 'Defend a thesis in a C1 academic Q&A using hedging and indirect speech.',
      modelDe: `Es sei dahingestellt, ob diese Maßnahme allein ausreicht; dennoch dürfte sie mittelfristig zu einer spürbaren Entlastung führen, sofern begleitende Förderprogramme greifen.`,
      modelEn: `It remains to be seen whether this measure alone is sufficient; nevertheless, it should lead to noticeable relief in the medium term, provided accompanying support programs take effect.`,
      tips: [
        'Master Nominalisierung & Partizipialattribute ("die vom Gremium beschlossene Reform") for C1 Lesen & Schreiben.',
        'Use Konjunktiv I for neutral reporting of sources ("Der Autor betont, die Studie zeige...") in TestDaF/DSH/telc C1.',
        'Avoid repetitive "sehr gut/schlecht"—use C1 precision ("vielversprechend, fragwürdig, ausschlaggebend, unumgänglich").',
      ],
    },
  },
  C2: {
    level: 'C2',
    exams: ['Goethe-Zertifikat C2: Großes Deutsches Sprachdiplom (GDS)', 'ÖSD Zertifikat C2'],
    passRule: '60% per module (Lesen, Hören, Schreiben, Sprechen can be taken individually).',
    modules: [
      { skill: 'Lesen (Reading)', duration: '80 min', task: '4 parts: literary & feuilleton texts, subtle pragmatic tone, implicit irony, complex discourse cohesion.' },
      { skill: 'Hören (Listening)', duration: '35 min', task: 'Natural-speed radio features, dialectal/colloquial nuances, implicit speaker stance.' },
      { skill: 'Schreiben (Writing)', duration: '80 min', task: 'Part 1: Precision editing/reformulation (10 items). Part 2: 350-word essay on a philosophical/literary or societal prompt.' },
      { skill: 'Sprechen (Speaking)', duration: '15 min', task: '5-minute formal monologue + spontaneous controversial debate with examiners.' },
    ],
    reading: {
      title: 'Lesen — Sprachwandel und Stilbewusstsein (C2 GDS Style)',
      passageDe: `Wer Sprachwandel vorschnell als Verfall abtut, verkennt die historische Wandelbarkeit jeglicher Ausdrucksformen. Gleichwohl entbindet diese Einsicht niemanden von stilistischer Sorgfalt: Gerade im öffentlichen Diskurs entscheidet die präzise Wahl der Register darüber, ob ein Gedanke lediglich an der Oberfläche verbleibt oder seine volle gedankliche Schärfe entfaltet.`,
      passageEn: `Anyone who hastily dismisses language change as decay misjudges the historical mutability of all forms of expression. Nevertheless, this insight exempts no one from stylistic care: especially in public discourse, the precise choice of register determines whether a thought merely remains on the surface or unfolds its full intellectual sharpness.`,
      questions: [
        {
          id: 'c2-ex-q1',
          promptDe: 'Welche Position vertritt der Verfasser gegenüber dem Sprachwandel?',
          promptEn: 'What stance does the author take toward language change?',
          options: [
            'Er lehnt jede Veränderung der Standardsprache strikt ab.',
            'Er akzeptiert Sprachwandel, plädiert aber zugleich für bewusste Sprachpräzision.',
            'Er hält Stilistik im öffentlichen Diskurs für irrelevant.',
          ],
          correctIndex: 1,
          expDe: 'Der Text verbindet die Akzeptanz von Sprachwandel ("historische Wandelbarkeit") mit dem Anspruch auf "stilistische Sorgfalt".',
          expEn: 'The text combines acceptance of language change with a call for stylistic precision.',
        },
        {
          id: 'c2-ex-q2',
          promptDe: 'Was bedeutet "Gleichwohl" im zweiten Satz?',
          promptEn: 'What does "Gleichwohl" mean in the second sentence?',
          options: ['Folglich (consequently)', 'Dennoch / nichtsdestoweniger (nevertheless)', 'Nämlich (namely)'],
          correctIndex: 1,
          expDe: '"Gleichwohl" ist ein gehobenes Konjunktionaladverb für "dennoch / trotzdem".',
          expEn: '"Gleichwohl" is a formal/literary adverb meaning "nevertheless / all the same".',
        },
      ],
    },
    writing: {
      promptDe: 'C2 Essay-Impuls: "Braucht eine beschleunigte Gesellschaft mehr Langsamkeit?" Verfassen Sie eine stilistisch souveräne Stellungnahme.',
      promptEn: 'Craft a C2-level philosophical/societal reflection using idiomatic precision and varied syntax.',
      modelDe: `Dass Beschleunigung zum Signum der Moderne avanciert ist, bedarf kaum noch eines Belegs. Doch wo Effizienz zum Selbstzweck gerinnt, droht jene Muße verloren zu gehen, aus der heraus überhaupt erst tiefgreifende Urteilskraft erwächst. Langsamkeit bedeutet in diesem Sinne keine rückwärtsgewandte Verweigerung, sondern die bewusste Rückgewinnung von Resonanzraum.`,
      modelEn: `That acceleration has become the hallmark of modernity scarcely requires proof. Yet where efficiency solidifies into an end in itself, the very leisure from which profound judgment first arises threatens to be lost. Slowness in this sense does not mean backward-looking refusal, but the conscious reclamation of space for resonance.`,
      redemittel: [
        'Es greift zu kurz, wollte man ... lediglich auf ... reduzieren.',
        'Gleichwohl / Indes bleibt zu bedenken, dass ...',
        'Wo ... zum Selbstzweck gerinnt, droht ...',
        'Nicht von ungefähr drängt sich der Eindruck auf, dass ...',
      ],
    },
    speaking: {
      taskDe: 'C2 Debatte: Reagieren Sie souverän auf provokante Gegenfragen ohne Zögern, mit idiomatischer Sicherheit.',
      taskEn: 'Respond with idiomatic nuance and rhetorical control to provocative examiner follow-ups.',
      modelDe: `So reizvoll diese Zuspitzung auf den ersten Blick erscheinen mag, verstellt sie doch den Blick auf die strukturellen Ursachen des Problems.`,
      modelEn: `As appealing as this pointed formulation may seem at first glance, it obscures the structural causes of the problem.`,
      tips: [
        'For Goethe C2 Schreiben Teil 1 (Umformung/Textkorrektur), drill Funktionsverbgefüge, Konjunktiv I/II, and subtle preposition government.',
        'Vary sentence openings (Vorfeld) naturally: use fronted participle clauses, concession clauses, and idiomatic adverbs ("indes, gleichwohl, mitnichten").',
      ],
    },
  },
};
