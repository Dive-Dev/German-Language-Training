const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function getConfig(overrides = {}) {
  loadEnvFile(path.resolve(process.cwd(), '.env'));

  const port = Number(overrides.port ?? process.env.PORT ?? 3000);
  const baseUrl = (overrides.baseUrl ?? process.env.BASE_URL ?? `http://localhost:${port}`).replace(/\/+$/, '');
  const sessionSecret =
    overrides.sessionSecret ??
    process.env.SESSION_SECRET ??
    crypto.createHash('sha256').update(`deutschweg-dev-${process.cwd()}`).digest('hex');

  const enableDemoSso = String(overrides.enableDemoSso ?? process.env.ENABLE_DEMO_SSO ?? 'true').toLowerCase() !== 'false';

  const providers = {
    google: {
      id: 'google',
      name: 'Google',
      enabled: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: 'https://oauth2.googleapis.com/token',
      userinfoUrl: 'https://openidconnect.googleapis.com/v1/userinfo',
      scope: 'openid profile email',
    },
    github: {
      id: 'github',
      name: 'GitHub',
      enabled: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
      clientId: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
      authorizeUrl: 'https://github.com/login/oauth/authorize',
      tokenUrl: 'https://github.com/login/oauth/access_token',
      userinfoUrl: 'https://api.github.com/user',
      emailsUrl: 'https://api.github.com/user/emails',
      scope: 'read:user user:email',
    },
    oidc: {
      id: 'oidc',
      name: process.env.OIDC_NAME || 'Enterprise SSO',
      enabled: Boolean(
        process.env.OIDC_CLIENT_ID &&
          process.env.OIDC_CLIENT_SECRET &&
          process.env.OIDC_AUTHORIZE_URL &&
          process.env.OIDC_TOKEN_URL &&
          process.env.OIDC_USERINFO_URL
      ),
      clientId: process.env.OIDC_CLIENT_ID || '',
      clientSecret: process.env.OIDC_CLIENT_SECRET || '',
      authorizeUrl: process.env.OIDC_AUTHORIZE_URL || '',
      tokenUrl: process.env.OIDC_TOKEN_URL || '',
      userinfoUrl: process.env.OIDC_USERINFO_URL || '',
      scope: process.env.OIDC_SCOPE || 'openid profile email',
    },
    demo: {
      id: 'demo',
      name: 'Quick Demo SSO',
      enabled: enableDemoSso,
    },
  };

  return {
    port,
    baseUrl,
    sessionSecret,
    enableDemoSso,
    dbPath: overrides.dbPath ?? process.env.DB_PATH ?? path.resolve(process.cwd(), 'data', 'deutschweg.db'),
    providers,
  };
}

module.exports = { getConfig };
