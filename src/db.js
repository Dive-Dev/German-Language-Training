const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

function createDatabase(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sso_provider TEXT NOT NULL,
      sso_subject TEXT NOT NULL,
      email TEXT NOT NULL,
      name TEXT NOT NULL,
      avatar_url TEXT DEFAULT '',
      target_cefr TEXT NOT NULL DEFAULT 'B2',
      study_mode TEXT NOT NULL DEFAULT 'bilingual',
      xp INTEGER NOT NULL DEFAULT 0,
      streak_days INTEGER NOT NULL DEFAULT 1,
      last_study_date TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(sso_provider, sso_subject)
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL,
      cefr_level TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'completed',
      grammar_done INTEGER NOT NULL DEFAULT 1,
      vocab_done INTEGER NOT NULL DEFAULT 1,
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS vocab_mastery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      vocab_id TEXT NOT NULL,
      cefr_level TEXT NOT NULL,
      mastery_score INTEGER NOT NULL DEFAULT 0,
      review_count INTEGER NOT NULL DEFAULT 0,
      last_reviewed_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, vocab_id)
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL,
      cefr_level TEXT NOT NULL,
      score INTEGER NOT NULL,
      total INTEGER NOT NULL,
      percentage INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS local_accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const stmts = {
    findUserBySso: db.prepare('SELECT * FROM users WHERE sso_provider = ? AND sso_subject = ?'),
    findUserById: db.prepare('SELECT * FROM users WHERE id = ?'),
    insertUser: db.prepare(`
      INSERT INTO users (sso_provider, sso_subject, email, name, avatar_url, last_study_date)
      VALUES (?, ?, ?, ?, ?, date('now'))
    `),
    updateUserProfileOnLogin: db.prepare(`
      UPDATE users
      SET email = ?, name = ?, avatar_url = ?, updated_at = datetime('now')
      WHERE id = ?
    `),
    updateUserPreferences: db.prepare(`
      UPDATE users
      SET target_cefr = COALESCE(?, target_cefr),
          study_mode = COALESCE(?, study_mode),
          updated_at = datetime('now')
      WHERE id = ?
    `),
    touchStudyActivity: db.prepare(`
      UPDATE users
      SET xp = xp + ?,
          streak_days = CASE
            WHEN last_study_date = date('now') THEN streak_days
            WHEN last_study_date = date('now', '-1 day') THEN streak_days + 1
            ELSE 1
          END,
          last_study_date = date('now'),
          updated_at = datetime('now')
      WHERE id = ?
    `),
    upsertLessonProgress: db.prepare(`
      INSERT INTO lesson_progress (user_id, lesson_id, cefr_level, status, grammar_done, vocab_done, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET
        status = excluded.status,
        grammar_done = MAX(lesson_progress.grammar_done, excluded.grammar_done),
        vocab_done = MAX(lesson_progress.vocab_done, excluded.vocab_done),
        completed_at = datetime('now')
    `),
    getLessonProgressByUser: db.prepare('SELECT * FROM lesson_progress WHERE user_id = ?'),
    upsertVocabMastery: db.prepare(`
      INSERT INTO vocab_mastery (user_id, vocab_id, cefr_level, mastery_score, review_count, last_reviewed_at)
      VALUES (?, ?, ?, ?, 1, datetime('now'))
      ON CONFLICT(user_id, vocab_id) DO UPDATE SET
        mastery_score = excluded.mastery_score,
        review_count = vocab_mastery.review_count + 1,
        last_reviewed_at = datetime('now')
    `),
    getVocabMasteryByUser: db.prepare('SELECT * FROM vocab_mastery WHERE user_id = ?'),
    insertQuizAttempt: db.prepare(`
      INSERT INTO quiz_attempts (user_id, lesson_id, cefr_level, score, total, percentage)
      VALUES (?, ?, ?, ?, ?, ?)
    `),
    getQuizAttemptsByUser: db.prepare(`
      SELECT * FROM quiz_attempts WHERE user_id = ? ORDER BY id DESC LIMIT 50
    `),
    findLocalAccountByEmail: db.prepare('SELECT * FROM local_accounts WHERE email = ?'),
    insertLocalAccount: db.prepare(`
      INSERT INTO local_accounts (email, password_hash, user_id) VALUES (?, ?, ?)
    `),
  };

  function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${derived}`;
  }

  function verifyPassword(password, storedHash) {
    if (!storedHash || !storedHash.includes(':')) return false;
    const [salt, hex] = storedHash.split(':');
    const expected = Buffer.from(hex, 'hex');
    const actual = crypto.scryptSync(password, salt, 64);
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  }

  return {
    db,
    close() {
      db.close();
    },
    upsertSsoUser({ provider, subject, email, name, avatarUrl = '' }) {
      const existing = stmts.findUserBySso.get(provider, subject);
      if (existing) {
        stmts.updateUserProfileOnLogin.run(email, name, avatarUrl, existing.id);
        return stmts.findUserById.get(existing.id);
      }
      const info = stmts.insertUser.run(provider, subject, email, name, avatarUrl);
      return stmts.findUserById.get(info.lastInsertRowid);
    },
    getUserById(userId) {
      return stmts.findUserById.get(userId);
    },
    updatePreferences(userId, { targetCefr, studyMode }) {
      stmts.updateUserPreferences.run(targetCefr ?? null, studyMode ?? null, userId);
      return stmts.findUserById.get(userId);
    },
    awardStudyXp(userId, xpDelta) {
      stmts.touchStudyActivity.run(xpDelta, userId);
      return stmts.findUserById.get(userId);
    },
    saveLessonProgress(userId, { lessonId, cefrLevel, status = 'completed', grammarDone = 1, vocabDone = 1 }) {
      stmts.upsertLessonProgress.run(userId, lessonId, cefrLevel, status, grammarDone ? 1 : 0, vocabDone ? 1 : 0);
    },
    getLessonProgress(userId) {
      return stmts.getLessonProgressByUser.all(userId);
    },
    saveVocabMastery(userId, { vocabId, cefrLevel, masteryScore }) {
      const clamped = Math.max(0, Math.min(3, Number(masteryScore) || 0));
      stmts.upsertVocabMastery.run(userId, vocabId, cefrLevel, clamped);
    },
    getVocabMastery(userId) {
      return stmts.getVocabMasteryByUser.all(userId);
    },
    recordQuizAttempt(userId, { lessonId, cefrLevel, score, total }) {
      const safeTotal = Math.max(1, Number(total) || 1);
      const safeScore = Math.max(0, Math.min(safeTotal, Number(score) || 0));
      const percentage = Math.round((safeScore / safeTotal) * 100);
      stmts.insertQuizAttempt.run(userId, lessonId, cefrLevel, safeScore, safeTotal, percentage);
      return { lessonId, cefrLevel, score: safeScore, total: safeTotal, percentage };
    },
    getQuizAttempts(userId) {
      return stmts.getQuizAttemptsByUser.all(userId);
    },
    signupLocalAccount({ name, email, password, targetCefr = 'B2' }) {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanName = String(name || '').trim() || cleanEmail.split('@')[0];
      if (!cleanEmail || !cleanEmail.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }
      if (!password || String(password).length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }
      if (stmts.findLocalAccountByEmail.get(cleanEmail)) {
        throw new Error('An account with this email already exists. Please log in.');
      }
      const userInfo = stmts.insertUser.run('local', `local:${cleanEmail}`, cleanEmail, cleanName, '');
      const userId = Number(userInfo.lastInsertRowid);
      const validCefr = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
      if (validCefr.includes(targetCefr)) {
        stmts.updateUserPreferences.run(targetCefr, null, userId);
      }
      stmts.insertLocalAccount.run(cleanEmail, hashPassword(String(password)), userId);
      return stmts.findUserById.get(userId);
    },
    loginLocalAccount({ email, password }) {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const acct = stmts.findLocalAccountByEmail.get(cleanEmail);
      if (!acct || !verifyPassword(String(password || ''), acct.password_hash)) {
        throw new Error('Invalid email or password.');
      }
      return stmts.findUserById.get(acct.user_id);
    },
  };
}

module.exports = { createDatabase };
