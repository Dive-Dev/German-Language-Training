const SESSION_KEY = 'dw_auth_session_v3';
const LOCAL_ACCOUNTS_KEY = 'dw_local_accounts_v2';

function randomHex(byteLen = 12) {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256Hex(text) {
  if (!globalThis.crypto?.subtle) return null;
  const raw = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', raw);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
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

export async function signUpSimple({ name, email, password, targetCefr = 'B2' }) {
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

  // Sync with local Node backend when available
  try {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: cleanName, email: cleanEmail, password, targetCefr }),
    });
    if (res.status === 400) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Signup failed.');
    }
  } catch (err) {
    if (err instanceof Error && err.name !== 'TypeError') throw err;
  }

  const hash = await sha256Hex(`${cleanEmail}:${password}`);
  if (hash) {
    const salt = randomHex(12);
    const saltedHash = await sha256Hex(`${salt}:${password}`);
    accounts[cleanEmail] = {
      name: cleanName,
      email: cleanEmail,
      salt,
      hash: saltedHash,
      targetCefr,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  }

  const user = {
    provider: 'email',
    subject: `email_${cleanEmail}`,
    email: cleanEmail,
    name: cleanName,
    targetCefr,
    signedInAt: new Date().toISOString(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function loginSimple({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Please enter both email and password.');
  }

  const accounts = loadLocalAccounts();
  const acct = accounts[cleanEmail];

  if (acct && globalThis.crypto?.subtle) {
    const hash = await sha256Hex(`${acct.salt}:${password}`);
    if (hash !== acct.hash) {
      throw new Error('Invalid email or password.');
    }
    const user = {
      provider: 'email',
      subject: `email_${cleanEmail}`,
      email: cleanEmail,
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

export async function resetPasswordSimple({ email, newPassword, confirmPassword }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (!newPassword || String(newPassword).length < 6) {
    throw new Error('New password must be at least 6 characters.');
  }
  if (confirmPassword !== undefined && newPassword !== confirmPassword) {
    throw new Error('Passwords do not match.');
  }

  const accounts = loadLocalAccounts();
  let updatedLocally = false;

  if (accounts[cleanEmail] && globalThis.crypto?.subtle) {
    const salt = randomHex(12);
    const hash = await sha256Hex(`${salt}:${newPassword}`);
    accounts[cleanEmail].salt = salt;
    accounts[cleanEmail].hash = hash;
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
    updatedLocally = true;
  }

  let updatedOnServer = false;
  try {
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, newPassword }),
    });
    if (res.ok) {
      updatedOnServer = true;
    } else if (!updatedLocally) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'No account found with that email address.');
    }
  } catch (err) {
    if (!updatedLocally) {
      if (err instanceof Error && err.name !== 'TypeError') throw err;
      throw new Error('No account found with that email address.');
    }
  }

  if (!updatedLocally && !updatedOnServer) {
    throw new Error('No account found with that email address.');
  }

  return { email: cleanEmail };
}
