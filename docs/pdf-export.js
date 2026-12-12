// Zero-dependency client-side PDF 1.4 generator (WinAnsiEncoding with full German äöüß support)
// - Level PDFs: Exact 1:1 page parity with website (PDF Page 1..100 == Website Page 1..100)
// - Cheat Sheet PDFs: Compact 1-page quick-reference sheets covering essentials only

const WINANSI_EXTRAS = new Map([
  ['€', 0x80],
  ['‚', 0x82],
  ['„', 0x84],
  ['…', 0x85],
  ['†', 0x86],
  ['‡', 0x87],
  ['‰', 0x89],
  ['‹', 0x8b],
  ['‘', 0x91],
  ['’', 0x92],
  ['“', 0x93],
  ['”', 0x94],
  ['•', 0x95],
  ['–', 0x96],
  ['—', 0x97],
  ['™', 0x99],
  ['›', 0x9b],
]);

function normalizeTextForPdf(str = '') {
  return String(str)
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/↔/g, '<->')
    .replace(/≠/g, '!=')
    .replace(/✓|✔|✅/g, '[OK]')
    .replace(/🔊|🎵|📖|⚡|📐|🎯|⬇/g, '')
    .replace(/\r?\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function encodeWinAnsiPdfLiteral(text) {
  const clean = normalizeTextForPdf(text);
  const bytes = [];
  for (const ch of clean) {
    const code = ch.codePointAt(0);
    let byteVal = 0x3f; // '?'
    if (code >= 0x20 && code <= 0x7e) {
      byteVal = code;
    } else if (code >= 0xa0 && code <= 0xff) {
      byteVal = code;
    } else if (WINANSI_EXTRAS.has(ch)) {
      byteVal = WINANSI_EXTRAS.get(ch);
    }

    if (byteVal === 0x28 || byteVal === 0x29 || byteVal === 0x5c) {
      bytes.push(0x5c, byteVal);
    } else if (byteVal >= 0x80) {
      const oct = byteVal.toString(8).padStart(3, '0');
      bytes.push(0x5c, oct.charCodeAt(0), oct.charCodeAt(1), oct.charCodeAt(2));
    } else {
      bytes.push(byteVal);
    }
  }
  return `(${String.fromCharCode(...bytes)})`;
}

function wrapText(text, maxChars) {
  const clean = normalizeTextForPdf(text);
  if (!clean) return [''];
  const words = clean.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      if (word.length <= maxChars) {
        current = word;
      } else {
        for (let i = 0; i < word.length; i += maxChars) {
          lines.push(word.slice(i, i + maxChars));
        }
      }
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

class PdfDocumentBuilder {
  constructor({ marginX = 40, topY = 804, bottomY = 40, autoPaginate = true } = {}) {
    this.pageWidth = 595; // A4 portrait pt
    this.pageHeight = 842;
    this.marginX = marginX;
    this.topY = topY;
    this.bottomY = bottomY;
    this.autoPaginate = autoPaginate;
    this.pages = [];
    this.currentOps = [];
    this.y = this.topY;
  }

  startNewPage() {
    if (this.currentOps.length > 0 || this.pages.length > 0) {
      this.pages.push(this.currentOps);
    }
    this.currentOps = [];
    this.y = this.topY;
  }

  ensureSpace(neededHeight) {
    if (this.autoPaginate && this.y - neededHeight < this.bottomY) {
      this.startNewPage();
    }
  }

  drawLine(x1, y1, x2, y2, rgb = [0.85, 0.88, 0.92], width = 0.7) {
    this.currentOps.push(
      `q ${width} w ${rgb[0]} ${rgb[1]} ${rgb[2]} RG ${x1} ${y1} m ${x2} ${y2} l S Q`
    );
  }

  drawRect(x, y, w, h, fillRgb) {
    this.currentOps.push(
      `q ${fillRgb[0]} ${fillRgb[1]} ${fillRgb[2]} rg ${x} ${y} ${w} ${h} re f Q`
    );
  }

  drawTextLine(text, x, y, { font = 'F1', size = 9.5, rgb = [0.06, 0.09, 0.16] } = {}) {
    const lit = encodeWinAnsiPdfLiteral(text);
    this.currentOps.push(
      `BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x} ${y} Tm ${lit} Tj ET`
    );
  }

  addTitleBanner(title, subtitle, { height = 42, titleSize = 14, subSize = 8.6 } = {}) {
    const w = this.pageWidth - this.marginX * 2;
    const usableW = w - 24;
    const maxTitleChars = Math.max(24, Math.floor(usableW / (titleSize * 0.52)));
    const maxSubChars = Math.max(30, Math.floor(usableW / (subSize * 0.5)));
    const titleLines = wrapText(title, maxTitleChars).slice(0, 2);
    const subLines = subtitle ? wrapText(subtitle, maxSubChars).slice(0, 2) : [];

    const neededH = Math.max(height, 14 + titleLines.length * (titleSize + 3) + subLines.length * (subSize + 3) + 6);
    this.ensureSpace(neededH + 10);
    this.drawRect(this.marginX, this.y - neededH + 8, w, neededH, [0.06, 0.46, 0.43]);

    let ty = this.y - 8;
    for (const tl of titleLines) {
      this.drawTextLine(tl, this.marginX + 12, ty, { font: 'F2', size: titleSize, rgb: [1, 1, 1] });
      ty -= titleSize + 3;
    }
    for (const sl of subLines) {
      this.drawTextLine(sl, this.marginX + 12, ty, { font: 'F1', size: subSize, rgb: [0.86, 0.98, 0.96] });
      ty -= subSize + 3;
    }
    this.y -= neededH + 8;
  }

  addSectionHeading(text, { size = 10.5, gapBefore = 3, gapAfter = 9 } = {}) {
    this.ensureSpace(22);
    this.y -= gapBefore;
    this.drawTextLine(text, this.marginX, this.y, {
      font: 'F2',
      size,
      rgb: [0.06, 0.46, 0.43],
    });
    this.y -= 4;
    this.drawLine(this.marginX, this.y, this.pageWidth - this.marginX, this.y, [0.76, 0.88, 0.86], 0.8);
    this.y -= gapAfter;
  }

  addParagraph(
    text,
    { font = 'F1', size = 9, rgb = [0.2, 0.25, 0.33], indent = 0, lineMult = 1.35, gapAfter = 2 } = {}
  ) {
    const usableWidth = this.pageWidth - this.marginX * 2 - indent;
    const approxChars = Math.max(26, Math.floor(usableWidth / (size * 0.5)));
    const lines = wrapText(text, approxChars);
    const lineHeight = size * lineMult;
    for (const line of lines) {
      if (this.y < this.bottomY) {
        if (this.autoPaginate) this.startNewPage();
        else break;
      }
      this.drawTextLine(line, this.marginX + indent, this.y, { font, size, rgb });
      this.y -= lineHeight;
    }
    this.y -= gapAfter;
  }

  addBoxedBlock(lines, { bgRgb = [0.95, 0.97, 0.99], textRgb = [0.06, 0.09, 0.16], font = 'F2', size = 8.6 } = {}) {
    const lineH = size * 1.35;
    const boxH = lines.length * lineH + 10;
    this.ensureSpace(boxH + 4);
    const w = this.pageWidth - this.marginX * 2;
    this.drawRect(this.marginX, this.y - boxH + 10, w, boxH, bgRgb);
    let ty = this.y - 2;
    for (const ln of lines) {
      this.drawTextLine(ln, this.marginX + 8, ty, { font, size, rgb: textRgb });
      ty -= lineH;
    }
    this.y -= boxH + 5;
  }

  addTable(headers, rows, colWidths, { fontSize = 8, lineHeight = 10.5, padY = 5 } = {}) {
    const headerH = 16;
    this.ensureSpace(headerH + 20);
    const totalW = colWidths.reduce((a, b) => a + b, 0);

    this.drawRect(this.marginX, this.y - 11, totalW, headerH, [0.92, 0.95, 0.97]);
    let cx = this.marginX + 5;
    headers.forEach((h, i) => {
      this.drawTextLine(h, cx, this.y - 6, { font: 'F2', size: fontSize + 0.3, rgb: [0.06, 0.09, 0.16] });
      cx += colWidths[i];
    });
    this.y -= headerH;

    for (const row of rows) {
      const cellLines = row.map((cell, i) => {
        const maxC = Math.max(10, Math.floor((colWidths[i] - 8) / (fontSize * 0.52)));
        return wrapText(cell, maxC);
      });
      const maxLines = Math.max(...cellLines.map((l) => l.length));
      const h = Math.max(15, maxLines * lineHeight + padY);
      this.ensureSpace(h + 2);

      let rx = this.marginX + 5;
      cellLines.forEach((lines, i) => {
        lines.forEach((line, lIdx) => {
          this.drawTextLine(line, rx, this.y - 8 - lIdx * lineHeight, {
            font: i === 0 ? 'F2' : 'F1',
            size: fontSize,
            rgb: [0.15, 0.2, 0.28],
          });
        });
        rx += colWidths[i];
      });
      this.y -= h;
      this.drawLine(this.marginX, this.y + 2, this.marginX + totalW, this.y + 2, [0.9, 0.92, 0.95], 0.45);
    }
    this.y -= 10;
  }

  buildBytes() {
    if (this.currentOps.length > 0 || this.pages.length === 0) {
      this.pages.push(this.currentOps);
      this.currentOps = [];
    }

    const totalPages = this.pages.length;
    const objects = [];
    const addObj = (body) => {
      objects.push(body);
      return objects.length;
    };

    const catalogId = addObj('');
    const pagesId = addObj('');
    const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

    const pageIds = [];
    for (let i = 0; i < totalPages; i += 1) {
      const ops = [...this.pages[i]];
      const footerLeft = encodeWinAnsiPdfLiteral('DeutschWeg (A1-C2 Bilingual German Learning)');
      const footerRight = encodeWinAnsiPdfLiteral(`Page ${i + 1} of ${totalPages}`);
      ops.push(
        `BT /F1 7.8 Tf 0.45 0.5 0.58 rg 1 0 0 1 ${this.marginX} 22 Tm ${footerLeft} Tj ET`,
        `BT /F1 7.8 Tf 0.45 0.5 0.58 rg 1 0 0 1 ${this.pageWidth - this.marginX - 58} 22 Tm ${footerRight} Tj ET`
      );
      const stream = ops.join('\n');
      const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      const pageId = addObj(
        `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${this.pageWidth} ${this.pageHeight}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
      );
      pageIds.push(pageId);
    }

    objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

    const chunks = ['%PDF-1.4\n'];
    const offsets = [0];
    let byteCursor = chunks[0].length;

    for (let i = 0; i < objects.length; i += 1) {
      offsets.push(byteCursor);
      const entry = `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
      chunks.push(entry);
      byteCursor += entry.length;
    }

    const xrefStart = byteCursor;
    let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i += 1) {
      xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    const trailer = `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
    chunks.push(xref, trailer);

    const fullStr = chunks.join('');
    const out = new Uint8Array(fullStr.length);
    for (let i = 0; i < fullStr.length; i += 1) {
      out[i] = fullStr.charCodeAt(i) & 0xff;
    }
    return out;
  }
}

// 1-Page Compact Master Cheat Sheet (Important & Quick Essentials Only)
export function generateCheatsheetPdfBytes(manifest) {
  const { cheatsheet } = manifest;
  const doc = new PdfDocumentBuilder({ marginX: 36, topY: 808, bottomY: 36, autoPaginate: false });

  doc.addTitleBanner(
    'DeutschWeg — Master Grammar Quick Cheat Sheet (A1–C2)',
    '1-Page Essential Reference: Cases, Word Order, Prepositions & Top False Friends',
    { height: 38, titleSize: 13, subSize: 8.2 }
  );

  doc.addSectionHeading('1. The 4 German Cases (Artikelübersicht)', { size: 9.8, gapBefore: 1, gapAfter: 7 });
  doc.addTable(
    ['Case', 'Masc (der)', 'Fem (die)', 'Neut (das)', 'Plural (die)'],
    cheatsheet.cases.map((r) => [r.caseName, r.masc, r.fem, r.neut, r.plural]),
    [163, 90, 88, 90, 92],
    { fontSize: 7.7, lineHeight: 9.5, padY: 4 }
  );

  doc.addSectionHeading('2. Sentence Word Order Formulas (Satzbau)', { size: 9.8, gapBefore: 1, gapAfter: 7 });
  doc.addTable(
    ['Sentence Type', 'Blueprint'],
    cheatsheet.wordOrder.map((w) => [w.type, w.formula]),
    [145, 378],
    { fontSize: 7.7, lineHeight: 9.5, padY: 4 }
  );

  doc.addSectionHeading('3. Top English–German False Friends', { size: 9.8, gapBefore: 1, gapAfter: 7 });
  doc.addTable(
    ['German Word', 'Wrong Guess', 'Actual Meaning'],
    cheatsheet.falseFriends.map((f) => [f.de, f.wrongGuess, f.realMeaningEn]),
    [115, 115, 293],
    { fontSize: 7.7, lineHeight: 9.5, padY: 4 }
  );

  doc.addSectionHeading('4. High-Speed Grammar Shortcuts', { size: 9.8, gapBefore: 1, gapAfter: 8 });
  doc.addParagraph('• Gender: -er/-ig/-ling = der | -ung/-heit/-keit/-tion/-e = die | -chen/-lein/-ment/-um = das | ALL plurals = die.', { size: 8, gapAfter: 2 });
  doc.addParagraph('• Accusative Preps: bis, durch, für, gegen, ohne, um  |  Dative Preps: aus, bei, mit, nach, seit, von, zu, gegenüber.', { size: 8, gapAfter: 2 });
  doc.addParagraph('• Two-Way Preps (an, auf, hinter, in, neben, über, unter, vor, zwischen): Static Wo? -> Dative | Motion Wohin? -> Accusative.', { size: 8, gapAfter: 2 });
  doc.addParagraph('• Perfekt: haben (~85%) vs. sein (movement A->B, state change, bleiben/sein); no ge- on be-/ver-/er-/-ieren verbs.', { size: 8, gapAfter: 2 });

  return doc.buildBytes();
}

// 1-Page Compact Per-Level Cheat Sheet (Important & Quick Essentials for A1..C2)
export function generateLevelCheatsheetPdfBytes(manifest, levelCode) {
  const code = String(levelCode || 'A1').toUpperCase();
  const sheet = manifest.levelCheatsheets?.[code];
  if (!sheet) {
    throw new Error(`No cheat sheet found for level ${code}`);
  }

  const doc = new PdfDocumentBuilder({ marginX: 36, topY: 808, bottomY: 36, autoPaginate: false });

  doc.addTitleBanner(
    `DeutschWeg ${code} Quick Cheat Sheet — ${sheet.titleEn}`,
    sheet.titleDe,
    { height: 38, titleSize: 12.2, subSize: 8.2 }
  );
  doc.addParagraph(sheet.summaryEn, { font: 'F2', size: 8.2, gapAfter: 3 });

  for (const sec of sheet.sections) {
    doc.addSectionHeading(sec.heading, { size: 9.6, gapBefore: 1, gapAfter: 7 });
    doc.addTable(
      ['Topic', 'Key Rule / Pattern', 'Example'],
      sec.rows,
      [112, 236, 175],
      { fontSize: 7.5, lineHeight: 9.2, padY: 4 }
    );
  }

  if (sheet.quickTips && sheet.quickTips.length > 0) {
    doc.addSectionHeading(`${code} Quick Memory Tips`, { size: 9.6, gapBefore: 1, gapAfter: 7 });
    for (const tip of sheet.quickTips) {
      doc.addParagraph(`• ${tip}`, { size: 7.9, rgb: [0.55, 0.27, 0.04], gapAfter: 1.5 });
    }
  }

  return doc.buildBytes();
}

// Exact 100-Page Level PDF: PDF Page 1..100 == Website Page 1..100
export function generateLevelPdfBytes(levelData) {
  const meta = levelData.level;
  const doc = new PdfDocumentBuilder({ marginX: 38, topY: 804, bottomY: 38, autoPaginate: false });

  levelData.pages.forEach((page, index) => {
    if (index > 0) {
      doc.startNewPage();
    }

    // Header banner showing exact Website Page N/100 correspondence
    doc.addTitleBanner(
      `${meta.code} · Page ${page.pageNumber} of ${levelData.pagesCount}: ${page.titleEn}`,
      `Unit ${page.unit}/10: ${page.unitTitleEn}  |  ${page.unitTitleDe}`,
      { height: 40, titleSize: 11.5, subSize: 8.1 }
    );

    doc.addParagraph(`EN: ${page.quickSummaryEn}`, { font: 'F2', size: 8.7, rgb: [0.08, 0.12, 0.2], gapAfter: 2 });
    doc.addParagraph(`DE: ${page.quickSummaryDe}`, { size: 8.4, rgb: [0.32, 0.39, 0.48], gapAfter: 5 });

    // Grammar Rule, Pattern, Tip & Bilingual Examples
    for (const rule of page.grammarRules) {
      doc.addSectionHeading(`Grammar & Usage — ${rule.headingEn}`, { size: 10, gapBefore: 2, gapAfter: 8 });
      doc.addParagraph(rule.explanationEn, { size: 8.6, gapAfter: 2 });
      doc.addParagraph(rule.explanationDe, { size: 8.3, rgb: [0.32, 0.39, 0.48], gapAfter: 5 });

      const patternLines = wrapText(`Pattern: ${rule.pattern}`, 92);
      doc.addBoxedBlock(patternLines, {
        bgRgb: [0.08, 0.11, 0.18],
        textRgb: [0.97, 0.98, 0.99],
        font: 'F2',
        size: 8.3,
      });

      const tipLines = wrapText(`Quick Memory Tip: ${rule.quickTip}`, 96);
      doc.addBoxedBlock(tipLines, {
        bgRgb: [0.99, 0.95, 0.78],
        textRgb: [0.55, 0.25, 0.04],
        font: 'F1',
        size: 8.3,
      });

      doc.addParagraph('Bilingual Examples:', { font: 'F2', size: 8.6, rgb: [0.06, 0.09, 0.16], gapAfter: 2 });
      for (const ex of rule.examples) {
        doc.addParagraph(`• ${ex.de}  —  ${ex.en}  [${ex.note}]`, { size: 8.2, indent: 6, gapAfter: 2 });
      }
    }

    // Focused Vocabulary Table for this Page
    doc.addSectionHeading(`Focused Vocabulary (Page ${page.pageNumber})`, { size: 10, gapBefore: 3, gapAfter: 7 });
    doc.addTable(
      ['German', 'English', 'Say It', 'Context Example'],
      page.vocabulary.map((v) => [
        v.plural ? `${v.de} (Pl: ${v.plural})` : v.de,
        v.en,
        v.pronunciationHint || '-',
        `${v.exampleDe} / ${v.exampleEn}`,
      ]),
      [115, 95, 85, 224],
      { fontSize: 7.7, lineHeight: 9.5, padY: 4 }
    );

    // Quick Check Quiz for this Page (Answers placed in Answer Key at the end)
    if (page.quiz && page.quiz.length > 0) {
      doc.addSectionHeading(`Page ${page.pageNumber} Check Quiz (See Answer Key at End)`, { size: 10, gapBefore: 2, gapAfter: 7 });
      page.quiz.forEach((q, qIdx) => {
        const opts = q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('   ');
        doc.addParagraph(`${qIdx + 1}. ${q.promptEn} (${q.promptDe})`, {
          font: 'F2',
          size: 8.1,
          rgb: [0.08, 0.12, 0.2],
          gapAfter: 1,
        });
        doc.addParagraph(opts, {
          size: 7.8,
          indent: 8,
          rgb: [0.22, 0.28, 0.36],
          gapAfter: 3,
        });
      });
    }
  });

  // Dedicated Answer Key Section at the Very End of the PDF
  doc.autoPaginate = true;
  doc.startNewPage();
  doc.addTitleBanner(
    `${meta.code} Answer Key (Pages 1–${levelData.pagesCount})`,
    `Lösungsschlüssel für alle ${levelData.pagesCount} Seiten — ${meta.nameEn}`,
    { height: 40, titleSize: 12.5, subSize: 8.4 }
  );

  const answerRows = levelData.pages.map((page) => {
    const ansSummary = (page.quiz || [])
      .map((q, qIdx) => {
        const letter = String.fromCharCode(65 + q.correctIndex);
        return `${qIdx + 1}) ${letter}: ${q.options[q.correctIndex]}`;
      })
      .join('   |   ');
    return [`Page ${page.pageNumber}`, ansSummary];
  });

  doc.addTable(
    ['Lesson', 'Correct Quiz Answers'],
    answerRows,
    [62, 457],
    { fontSize: 7.5, lineHeight: 9.2, padY: 3.5 }
  );

  return doc.buildBytes();
}

export function triggerPdfDownload(bytes, filename) {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
