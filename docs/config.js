// DeutschWeg Static GitHub Pages Configuration
// Designed for 10,000+ concurrent users via static CDN + browser OAuth 2.0 PKCE SSO.
window.DEUTSCHWEG_CONFIG = {
  // Built-in Demo SSO works out of the box on GitHub Pages with zero setup.
  enableDemoSso: true,

  // Optional: Google OAuth 2.0 PKCE (create an OAuth Web Client ID in Google Cloud Console
  // and add your GitHub Pages URL e.g. https://<user>.github.io/<repo>/ as Authorized Redirect URI).
  google: {
    enabled: false,
    name: 'Google',
    clientId: '',
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userinfoUrl: 'https://openidconnect.googleapis.com/v1/userinfo',
    scope: 'openid profile email',
  },

  // Optional: Generic OIDC PKCE SSO (Auth0, Keycloak, Microsoft Entra ID, Okta)
  oidc: {
    enabled: false,
    name: 'Enterprise SSO',
    clientId: '',
    authorizeUrl: '',
    tokenUrl: '',
    userinfoUrl: '',
    scope: 'openid profile email',
  },

  // Optional: Cloud progress sync endpoint (e.g. Cloudflare Worker + KV/D1 or Supabase Edge Function)
  // Leave empty for zero-server GitHub Pages mode (persists per SSO account in browser storage).
  remoteSyncUrl: '',
};
