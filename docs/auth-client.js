const SESSION_KEY = 'dw_sso_session_v2';
const PKCE_STATE_KEY = 'dw_pkce_pending_v2';
const LOCAL_ACCOUNTS_KEY = 'dw_local_accounts_v2';
const SSO_RUNTIME_CFG_KEY = 'dw_sso_runtime_cfg_v1';

function base64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomString(len = 32) {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return base64Url(bytes);
}

async function sha256Challenge(verifier) {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64Url(digest);
}

async function hashPasswordSalted(password, saltHex) {
  const raw = new TextEncoder().encode(`${saltHex}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', raw);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getRedirectUri() {
  return `${window.location.origin}${window.location.pathname}`;
}

export function getEffectiveSsoConfig() {
  const base = window.DEUTSCHWEG_CONFIG || {};
  let runtime = {};
  try {
    const raw = localStorage.getItem(SSO_RUNTIME_CFG_KEY);
    if (raw) runtime = JSON.parse(raw);
  } catch {
    runtime = {};
  }

  const googleClientId = runtime.googleClientId || base.google?.clientId || '';
  const oidcClientId = runtime.oidcClientId || base.oidc?.clientId || '';
  const oidcAuthorizeUrl = runtime.oidcAuthorizeUrl || base.oidc?.authorizeUrl || '';
  const oidcTokenUrl = runtime.oidcTokenUrl || base.oidc?.tokenUrl || '';
  const oidcUserinfoUrl = runtime.oidcUserinfoUrl || base.oidc?.userinfoUrl || '';
  const oidcName = runtime.oidcName || base.oidc?.name || 'Enterprise SSO';

  return {
    enableDemoSso: base.enableDemoSso !== false,
    google: {
      ...(base.google || {}),
      name: 'Google',
      clientId: googleClientId,
      authorizeUrl: base.google?.authorizeUrl || 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: base.google?.tokenUrl || 'https://oauth2.googleapis.com/token',
      userinfoUrl: base.google?.userinfoUrl || 'https://openidconnect.googleapis.com/v1/userinfo',
      scope: base.google?.scope || 'openid profile email',
      enabled: Boolean(googleClientId && (runtime.googleClientId || base.google?.enabled !== false)),
    },
    oidc: {
      ...(base.oidc || {}),
      name: oidcName,
      clientId: oidcClientId,
      authorizeUrl: oidcAuthorizeUrl,
      tokenUrl: oidcTokenUrl,
      userinfoUrl: oidcUserinfoUrl,
      scope: base.oidc?.scope || 'openid profile email',
      enabled: Boolean(oidcClientId && oidcAuthorizeUrl && oidcTokenUrl && oidcUserinfoUrl),
    },
  };
}

export function saveSsoRuntimeConfig(partial) {
  const existing = (() => {
    try {
      return JSON.parse(localStorage.getItem(SSO_RUNTIME_CFG_KEY) || '{}');
    } catch {
      return {};
    }
  })();
  const next = { ...existing, ...partial };
  localStorage.setItem(SSO_RUNTIME_CFG_KEY, JSON.stringify(next));
  return getEffectiveSsoConfig();
}

export function getConfiguredProviders() {
  const cfg = getEffectiveSsoConfig();
  return [
    {
      id: 'google',
      name: cfg.google.name,
      enabled: cfg.google.enabled,
      kind: 'pkce',
    },
    {
      id: 'oidc',
      name: cfg.oidc.name,
      enabled: cfg.oidc.enabled,
      kind: 'pkce',
    },
    {
      id: 'demo',
      name: 'Quick Demo SSO',
      enabled: cfg.enableDemoSso,
      kind: 'demo',
    },
  ];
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

export function signOutSso() {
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
    throw new Error('An account with this email already exists. Please use Log In.');
  }

  const salt = randomString(12);
  const hash = await hashPasswordSalted(String(password), salt);
  accounts[cleanEmail] = {
    name: cleanName,
    email: cleanEmail,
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
    name: cleanName,
    targetCefr,
    avatarUrl: '',
    signedInAt: new Date().toISOString(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));

  // Best-effort sync with local Node/SQLite server if running locally
  fetch('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: cleanName, email: cleanEmail, password, targetCefr }),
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
    const hash = await hashPasswordSalted(String(password), acct.salt);
    if (hash !== acct.hash) {
      throw new Error('Invalid email or password.');
    }
    const user = {
      provider: 'email',
      subject: `email_${cleanEmail}`,
      email: cleanEmail,
      name: acct.name,
      targetCefr: acct.targetCefr || 'B2',
      avatarUrl: '',
      signedInAt: new Date().toISOString(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  }

  // Fallback check against local Node/SQLite backend if available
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
        avatarUrl: '',
        signedInAt: new Date().toISOString(),
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      return user;
    }
  } catch {
    // Static GitHub Pages mode has no backend
  }

  throw new Error('Account not found or incorrect password. Please check your details or Sign Up.');
}

export function signInWithDemoSso({ name, email }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) throw new Error('Email is required for SSO sign-in.');
  const cleanName = String(name || '').trim() || cleanEmail.split('@')[0];
  const subject = `demo_${cleanEmail}`;
  const user = {
    provider: 'demo',
    subject,
    email: cleanEmail,
    name: cleanName,
    avatarUrl: '',
    signedInAt: new Date().toISOString(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function startPkceLogin(providerId) {
  const cfg = getEffectiveSsoConfig();
  const provider = cfg[providerId];
  if (!provider || !provider.enabled || !provider.clientId) {
    throw new Error(`SSO provider "${providerId}" is not configured yet.`);
  }

  const state = randomString(24);
  const verifier = randomString(48);
  const challenge = await sha256Challenge(verifier);

  sessionStorage.setItem(
    PKCE_STATE_KEY,
    JSON.stringify({ providerId, state, verifier, createdAt: Date.now() })
  );

  const params = new URLSearchParams({
    client_id: provider.clientId,
    redirect_uri: getRedirectUri(),
    response_type: 'code',
    scope: provider.scope || 'openid profile email',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });

  if (providerId === 'google') {
    params.set('prompt', 'select_account');
  }

  window.location.assign(`${provider.authorizeUrl}?${params.toString()}`);
}

export async function handlePkceCallbackIfPresent() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const state = params.get('state');
  const error = params.get('error');

  if (!code && !error) return { handled: false };

  window.history.replaceState({}, '', getRedirectUri());

  if (error) {
    return { handled: true, error: params.get('error_description') || error };
  }

  const pendingRaw = sessionStorage.getItem(PKCE_STATE_KEY);
  sessionStorage.removeItem(PKCE_STATE_KEY);
  if (!pendingRaw) {
    return { handled: true, error: 'Missing PKCE session state.' };
  }

  const pending = JSON.parse(pendingRaw);
  if (pending.state !== state) {
    return { handled: true, error: 'SSO state mismatch.' };
  }

  const cfg = getEffectiveSsoConfig();
  const provider = cfg[pending.providerId];
  if (!provider) {
    return { handled: true, error: 'Unknown SSO provider.' };
  }

  const tokenRes = await fetch(provider.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({
      client_id: provider.clientId,
      code,
      redirect_uri: getRedirectUri(),
      grant_type: 'authorization_code',
      code_verifier: pending.verifier,
    }).toString(),
  });

  if (!tokenRes.ok) {
    return { handled: true, error: `SSO token exchange failed (${tokenRes.status}).` };
  }

  const tokenData = await tokenRes.json();
  const userRes = await fetch(provider.userinfoUrl, {
    headers: { Authorization: `Bearer ${tokenData.access_token}`, Accept: 'application/json' },
  });

  if (!userRes.ok) {
    return { handled: true, error: `Failed to fetch SSO profile (${userRes.status}).` };
  }

  const profile = await userRes.json();
  const subject = String(profile.sub || profile.id || '');
  const user = {
    provider: pending.providerId,
    subject,
    email: profile.email || `${subject}@sso.local`,
    name: profile.name || profile.preferred_username || profile.email || 'SSO Learner',
    avatarUrl: profile.picture || '',
    signedInAt: new Date().toISOString(),
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return { handled: true, user };
}
