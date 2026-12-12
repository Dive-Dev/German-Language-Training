const crypto = require('node:crypto');

const SESSION_COOKIE = 'dw_session';
const STATE_COOKIE = 'dw_sso_state';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(str) {
  return Buffer.from(str, 'base64url').toString('utf8');
}

function signToken(payload, secret) {
  const data = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token, secret) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(base64UrlDecode(data));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader = '') {
  const cookies = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) cookies[k] = decodeURIComponent(v);
  }
  return cookies;
}

function makeCookieHeader(name, value, maxAgeSeconds) {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax'];
  if (typeof maxAgeSeconds === 'number') {
    parts.push(`Max-Age=${maxAgeSeconds}`);
  }
  return parts.join('; ');
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createAuthManager(config, db) {
  const demoCodes = new Map();

  function getSessionUser(req) {
    const cookies = parseCookies(req.headers.cookie || '');
    const payload = verifyToken(cookies[SESSION_COOKIE], config.sessionSecret);
    if (!payload || !payload.uid) return null;
    return db.getUserById(payload.uid) || null;
  }

  function createSessionCookie(userId) {
    const token = signToken(
      { uid: userId, exp: Date.now() + SESSION_TTL_SECONDS * 1000 },
      config.sessionSecret
    );
    return makeCookieHeader(SESSION_COOKIE, token, SESSION_TTL_SECONDS);
  }

  function clearSessionCookie() {
    return makeCookieHeader(SESSION_COOKIE, '', 0);
  }

  function getAvailableProviders() {
    return [
      {
        id: 'google',
        name: config.providers.google.name,
        enabled: config.providers.google.enabled,
        loginUrl: '/auth/sso/google',
        kind: 'oauth2',
      },
      {
        id: 'github',
        name: config.providers.github.name,
        enabled: config.providers.github.enabled,
        loginUrl: '/auth/sso/github',
        kind: 'oauth2',
      },
      {
        id: 'oidc',
        name: config.providers.oidc.name,
        enabled: config.providers.oidc.enabled,
        loginUrl: '/auth/sso/oidc',
        kind: 'oidc',
      },
      {
        id: 'demo',
        name: config.providers.demo.name,
        enabled: config.providers.demo.enabled,
        loginUrl: '/auth/sso/demo',
        kind: 'demo-idp',
      },
    ];
  }

  function createStateCookie(providerId) {
    const state = crypto.randomBytes(24).toString('hex');
    const signed = signToken(
      { state, providerId, exp: Date.now() + 1000 * 60 * 10 },
      config.sessionSecret
    );
    return {
      state,
      cookieHeader: makeCookieHeader(STATE_COOKIE, signed, 600),
    };
  }

  function verifyStateCookie(req, expectedProviderId, incomingState) {
    const cookies = parseCookies(req.headers.cookie || '');
    const payload = verifyToken(cookies[STATE_COOKIE], config.sessionSecret);
    if (!payload) return false;
    return payload.providerId === expectedProviderId && payload.state === incomingState;
  }

  function getCallbackUrl(providerId) {
    return `${config.baseUrl}/auth/callback/${providerId}`;
  }

  function startSsoRedirect(providerId, res) {
    const provider = config.providers[providerId];
    if (!provider || !provider.enabled) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: `SSO provider '${providerId}' is not configured.` }));
      return;
    }

    const { state, cookieHeader } = createStateCookie(providerId);

    if (providerId === 'demo') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Set-Cookie': cookieHeader,
      });
      res.end(renderDemoSsoPage(state));
      return;
    }

    const params = new URLSearchParams({
      client_id: provider.clientId,
      redirect_uri: getCallbackUrl(providerId),
      response_type: 'code',
      scope: provider.scope,
      state,
    });

    if (providerId === 'google') {
      params.set('access_type', 'online');
      params.set('prompt', 'select_account');
    }

    res.writeHead(302, {
      Location: `${provider.authorizeUrl}?${params.toString()}`,
      'Set-Cookie': cookieHeader,
    });
    res.end();
  }

  function renderDemoSsoPage(state) {
    const safeState = escapeHtml(state);
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>DeutschWeg — Demo SSO Identity Provider</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f3f6fb; color: #0f172a; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1rem; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; max-width: 440px; width: 100%; padding: 2rem; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08); }
    .badge { display: inline-block; background: #e0f2fe; color: #0369a1; font-weight: 600; font-size: 0.78rem; padding: 0.25rem 0.6rem; border-radius: 999px; margin-bottom: 0.75rem; }
    h1 { font-size: 1.35rem; margin: 0 0 0.4rem; }
    p { color: #475569; font-size: 0.92rem; line-height: 1.45; margin: 0 0 1.25rem; }
    .preset-btn { width: 100%; text-align: left; padding: 0.85rem 1rem; border: 1px solid #cbd5e1; border-radius: 10px; background: #f8fafc; cursor: pointer; margin-bottom: 0.6rem; display: flex; justify-content: space-between; align-items: center; font-size: 0.94rem; }
    .preset-btn:hover { border-color: #0284c7; background: #f0f9ff; }
    .preset-meta { display: block; font-size: 0.8rem; color: #64748b; }
    hr { border: none; border-top: 1px solid #e2e8f0; margin: 1.25rem 0; }
    label { display: block; font-size: 0.84rem; font-weight: 600; margin-bottom: 0.3rem; }
    input { width: 100%; box-sizing: border-box; padding: 0.65rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 8px; margin-bottom: 0.85rem; font-size: 0.95rem; }
    .submit-btn { width: 100%; background: #0f766e; color: #fff; border: none; border-radius: 10px; padding: 0.75rem; font-weight: 600; font-size: 0.95rem; cursor: pointer; }
    .submit-btn:hover { background: #0d9488; }
    .back { display: inline-block; margin-top: 1rem; color: #64748b; font-size: 0.85rem; text-decoration: none; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">Local OIDC / SSO Identity Provider</span>
    <h1>Sign in to DeutschWeg</h1>
    <p>Choose a learner SSO account or enter your email to authenticate via the OAuth2 callback flow.</p>

    <form method="POST" action="/auth/sso/demo/authorize">
      <input type="hidden" name="state" value="${safeState}" />
      <input type="hidden" name="name" value="Alex Rivera" />
      <input type="hidden" name="email" value="alex.rivera@example.org" />
      <button class="preset-btn" type="submit">
        <span><strong>Alex Rivera</strong><span class="preset-meta">alex.rivera@example.org</span></span>
        <span>Continue →</span>
      </button>
    </form>

    <form method="POST" action="/auth/sso/demo/authorize">
      <input type="hidden" name="state" value="${safeState}" />
      <input type="hidden" name="name" value="Priya Sharma" />
      <input type="hidden" name="email" value="priya.sharma@example.org" />
      <button class="preset-btn" type="submit">
        <span><strong>Priya Sharma</strong><span class="preset-meta">priya.sharma@example.org</span></span>
        <span>Continue →</span>
      </button>
    </form>

    <hr />

    <form method="POST" action="/auth/sso/demo/authorize">
      <input type="hidden" name="state" value="${safeState}" />
      <label for="sso-name">Your Name</label>
      <input id="sso-name" name="name" type="text" placeholder="e.g., Maya Lin" required />
      <label for="sso-email">Email</label>
      <input id="sso-email" name="email" type="email" placeholder="maya@company.com" required />
      <button class="submit-btn" type="submit">Continue with SSO</button>
    </form>

    <a class="back" href="/">← Back to DeutschWeg</a>
  </div>
</body>
</html>`;
  }

  function handleDemoAuthorizePost(bodyString, res) {
    const form = new URLSearchParams(bodyString);
    const state = form.get('state') || '';
    const email = (form.get('email') || '').trim().toLowerCase();
    const name = (form.get('name') || '').trim() || email.split('@')[0] || 'Learner';

    if (!email || !state) {
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      res.end('Missing email or state');
      return;
    }

    const code = crypto.randomBytes(16).toString('hex');
    const subject = `demo:${crypto.createHash('sha256').update(email).digest('hex').slice(0, 16)}`;
    demoCodes.set(code, {
      subject,
      email,
      name,
      expiresAt: Date.now() + 60_000,
    });

    const callbackParams = new URLSearchParams({ code, state });
    res.writeHead(302, {
      Location: `/auth/callback/demo?${callbackParams.toString()}`,
    });
    res.end();
  }

  async function exchangeCodeForProfile(providerId, code) {
    if (providerId === 'demo') {
      const entry = demoCodes.get(code);
      demoCodes.delete(code);
      if (!entry || Date.now() > entry.expiresAt) {
        throw new Error('Invalid or expired demo SSO code.');
      }
      return entry;
    }

    const provider = config.providers[providerId];
    if (!provider || !provider.enabled) {
      throw new Error(`Provider ${providerId} is not enabled.`);
    }

    const tokenBody = new URLSearchParams({
      client_id: provider.clientId,
      client_secret: provider.clientSecret,
      code,
      redirect_uri: getCallbackUrl(providerId),
      grant_type: 'authorization_code',
    });

    const tokenRes = await fetch(provider.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: tokenBody.toString(),
    });

    if (!tokenRes.ok) {
      throw new Error(`SSO token exchange failed (${tokenRes.status}).`);
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;
    if (!accessToken) {
      throw new Error('SSO provider did not return an access_token.');
    }

    const userRes = await fetch(provider.userinfoUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
        'User-Agent': 'DeutschWeg-CEFR-App',
      },
    });

    if (!userRes.ok) {
      throw new Error(`SSO userinfo fetch failed (${userRes.status}).`);
    }

    const profile = await userRes.json();

    if (providerId === 'github') {
      let email = profile.email;
      if (!email && provider.emailsUrl) {
        const emailRes = await fetch(provider.emailsUrl, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/json',
            'User-Agent': 'DeutschWeg-CEFR-App',
          },
        });
        if (emailRes.ok) {
          const emails = await emailRes.json();
          const primary = emails.find((e) => e.primary && e.verified) || emails[0];
          email = primary?.email || `${profile.login}@users.noreply.github.com`;
        }
      }
      return {
        subject: String(profile.id),
        email: email || `${profile.login}@users.noreply.github.com`,
        name: profile.name || profile.login || 'GitHub Learner',
        avatarUrl: profile.avatar_url || '',
      };
    }

    // Google & standard OIDC userinfo shape
    const subject = String(profile.sub || profile.id || '');
    if (!subject) throw new Error('SSO profile missing subject identifier.');
    return {
      subject,
      email: profile.email || `${subject}@sso.local`,
      name: profile.name || profile.preferred_username || profile.email || 'SSO Learner',
      avatarUrl: profile.picture || '',
    };
  }

  async function handleSsoCallback(providerId, queryParams, req, res) {
    const code = queryParams.get('code');
    const state = queryParams.get('state');
    const error = queryParams.get('error');

    if (error) {
      res.writeHead(302, { Location: `/?auth_error=${encodeURIComponent(error)}` });
      res.end();
      return;
    }

    if (!code || !state || !verifyStateCookie(req, providerId, state)) {
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      res.end('Invalid SSO state or missing authorization code.');
      return;
    }

    try {
      const profile = await exchangeCodeForProfile(providerId, code);
      const user = db.upsertSsoUser({
        provider: providerId,
        subject: profile.subject,
        email: profile.email,
        name: profile.name,
        avatarUrl: profile.avatarUrl || '',
      });

      res.writeHead(302, {
        Location: '/',
        'Set-Cookie': [
          createSessionCookie(user.id),
          makeCookieHeader(STATE_COOKIE, '', 0),
        ],
      });
      res.end();
    } catch (err) {
      res.writeHead(302, {
        Location: `/?auth_error=${encodeURIComponent(err.message || 'SSO login failed')}`,
      });
      res.end();
    }
  }

  return {
    getSessionUser,
    createSessionCookie,
    clearSessionCookie,
    getAvailableProviders,
    startSsoRedirect,
    handleDemoAuthorizePost,
    handleSsoCallback,
  };
}

module.exports = { createAuthManager };
