const SESSION_KEY = 'dw_auth_session_v3';
const LOCAL_ACCOUNTS_KEY = 'dw_local_accounts_v2';
const OTP_CHALLENGES_KEY = 'dw_otp_challenges_v1';

function randomHex(byteLen = 12) {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSixDigitOtp() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

async function sha256Hex(text) {
  const raw = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', raw);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function validateAndFormatPhone(countryCode, rawNumber) {
  const digits = String(rawNumber || '').replace(/[\s\-().]/g, '');
  const prefix = String(countryCode || '').trim();
  const combined = digits.startsWith('+') ? digits : `${prefix}${digits}`;

  if (!/^\+[1-9]\d{6,14}$/.test(combined)) {
    throw new Error(
      'Enter a valid phone number (7–15 digits total with country code, e.g., +49 170 1234567).'
    );
  }
  return combined;
}

export function getCurrentSessionUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.subject || !parsed.provider) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function signOutAccount() {
  localStorage.removeItem(SESSION_KEY);
  fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
}

function loadLocalAccounts() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_ACCOUNTS_KEY) || '{}');
  } catch {
    return {};
  }
}

function findAccountByPhone(accounts, phone) {
  return Object.values(accounts).find((a) => a.phone === phone) || null;
}

function loadOtpChallenges() {
  try {
    return JSON.parse(localStorage.getItem(OTP_CHALLENGES_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveOtpChallenges(map) {
  localStorage.setItem(OTP_CHALLENGES_KEY, JSON.stringify(map));
}

export async function sendPhoneOtp(countryCode, rawNumber) {
  const phone = validateAndFormatPhone(countryCode, rawNumber);
  let otp = generateSixDigitOtp();
  let expiresInSeconds = 300;

  // Try backend OTP service if running on local Node server
  try {
    const res = await fetch('/api/auth/otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.demoOtp) otp = data.demoOtp;
      if (data.expiresInSeconds) expiresInSeconds = data.expiresInSeconds;
    } else if (res.status === 400) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Invalid phone number.');
    }
  } catch (err) {
    if (err.message && err.message.includes('valid phone')) throw err;
  }

  // Always store challenge client-side too so static GitHub Pages mode works 100% identically
  const challenges = loadOtpChallenges();
  challenges[phone] = {
    codeHash: await sha256Hex(`${phone}:${otp}`),
    expiresAt: Date.now() + expiresInSeconds * 1000,
    attempts: 0,
  };
  saveOtpChallenges(challenges);

  // Optional external SMS webhook
  const webhook = window.DEUTSCHWEG_CONFIG?.smsOtpWebhookUrl;
  if (webhook) {
    fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, otp }),
    }).catch(() => {});
  }

  return { phone, demoOtp: otp, expiresInSeconds };
}

export async function verifyPhoneOtpCode(countryCode, rawNumber, otpInput) {
  const phone = validateAndFormatPhone(countryCode, rawNumber);
  const cleanOtp = String(otpInput || '').trim();
  if (!/^\d{6}$/.test(cleanOtp)) {
    throw new Error('Please enter the 6-digit OTP code.');
  }

  const challenges = loadOtpChallenges();
  const entry = challenges[phone];
  if (!entry) {
    throw new Error('No active OTP for this number. Please click Send OTP first.');
  }
  if (Date.now() > entry.expiresAt) {
    delete challenges[phone];
    saveOtpChallenges(challenges);
    throw new Error('This OTP has expired. Please request a new code.');
  }
  if (entry.attempts >= 3) {
    delete challenges[phone];
    saveOtpChallenges(challenges);
    throw new Error('Too many incorrect OTP attempts. Please request a new code.');
  }

  const incomingHash = await sha256Hex(`${phone}:${cleanOtp}`);
  if (incomingHash !== entry.codeHash) {
    entry.attempts += 1;
    challenges[phone] = entry;
    saveOtpChallenges(challenges);
    throw new Error(`Incorrect OTP code (${3 - entry.attempts} attempts left).`);
  }

  delete challenges[phone];
  saveOtpChallenges(challenges);
  return phone;
}

export async function completePhoneOtpLogin({ countryCode, rawNumber, otp, name, targetCefr = 'B2' }) {
  const phone = await verifyPhoneOtpCode(countryCode, rawNumber, otp);
  const accounts = loadLocalAccounts();
  const existing = findAccountByPhone(accounts, phone);

  const user = existing
    ? {
        provider: 'phone',
        subject: `phone_${phone}`,
        email: existing.email,
        phone,
        name: existing.name,
        targetCefr: existing.targetCefr || 'B2',
        signedInAt: new Date().toISOString(),
      }
    : {
        provider: 'phone',
        subject: `phone_${phone}`,
        email: `${phone.replace('+', '')}@phone.local`,
        phone,
        name: String(name || '').trim() || `Learner ${phone.slice(-4)}`,
        targetCefr,
        signedInAt: new Date().toISOString(),
      };

  localStorage.setItem(SESSION_KEY, JSON.stringify(user));

  // Best-effort sync with local Node server if running locally
  fetch('/api/auth/otp/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, otp, name: user.name, targetCefr: user.targetCefr }),
  }).catch(() => {});

  return user;
}

export async function signUpWithPhoneOtp({ name, email, countryCode, rawNumber, password, targetCefr = 'B2', otp }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim() || cleanEmail.split('@')[0];
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password || String(password).length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const accounts = loadLocalAccounts();
  if (accounts[cleanEmail]) {
    throw new Error('An account with this email already exists. Please log in.');
  }

  const phone = await verifyPhoneOtpCode(countryCode, rawNumber, otp);
  if (findAccountByPhone(accounts, phone)) {
    throw new Error('This phone number is already registered. Please log in with Phone OTP.');
  }

  const salt = randomHex(12);
  const hash = await sha256Hex(`${salt}:${password}`);
  accounts[cleanEmail] = {
    name: cleanName,
    email: cleanEmail,
    phone,
    salt,
    hash,
    targetCefr,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));

  const user = {
    provider: 'email',
    subject: `email_${cleanEmail}`,
    email: cleanEmail,
    phone,
    name: cleanName,
    targetCefr,
    signedInAt: new Date().toISOString(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));

  fetch('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: cleanName, email: cleanEmail, phone, password, targetCefr }),
  }).catch(() => {});

  return user;
}

export async function loginSimple({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Please enter both email and password.');
  }

  const accounts = loadLocalAccounts();
  const acct = accounts[cleanEmail];

  if (acct) {
    const hash = await sha256Hex(`${acct.salt}:${password}`);
    if (hash !== acct.hash) {
      throw new Error('Invalid email or password.');
    }
    const user = {
      provider: 'email',
      subject: `email_${cleanEmail}`,
      email: cleanEmail,
      phone: acct.phone || '',
      name: acct.name,
      targetCefr: acct.targetCefr || 'B2',
      signedInAt: new Date().toISOString(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  }

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password }),
    });
    if (res.ok) {
      const data = await res.json();
      const user = {
        provider: 'email',
        subject: `email_${cleanEmail}`,
        email: cleanEmail,
        phone: data.user.phone || '',
        name: data.user.name,
        targetCefr: data.user.targetCefr || 'B2',
        signedInAt: new Date().toISOString(),
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      return user;
    }
  } catch {
    // Static GitHub Pages fallback
  }

  throw new Error('Account not found or incorrect password. Please check your details or Sign Up.');
}
