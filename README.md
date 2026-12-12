# DeutschWeg — German A1 to C2 (600 Pages · GitHub Pages Ready)

A lightweight, CDN-scalable bilingual (English + German) web platform to learn German from **A1 to C2** with **100 pages per CEFR level (600 pages total)**, **Simple SSO authentication**, and **CEFR progress tracking**.

## Scale & GitHub Pages Architecture (10,000+ Users)

- **100% Static CDN Deployment (`docs/`)**: Deployed via GitHub Pages (`.github/workflows/deploy-pages.yml`) with zero backend bottlenecks—static JSON chunks are served globally by GitHub Pages' CDN, supporting **10,000+ concurrent learners**.
- **Lazy-Loaded Per-Level Chunks**: `docs/data/manifest.json` (~254 KB raw) loads at startup, while each 100-page CEFR level (`docs/data/a1.json` .. `docs/data/c2.json`) loads on demand when selected.
- **Browser-Native OAuth 2.0 PKCE SSO + Demo SSO**:
  - Works out of the box with **Quick Demo SSO** (`docs/auth-client.js`).
  - Supports **Google OAuth 2.0 PKCE** and **Enterprise OIDC PKCE** (Auth0, Keycloak, Microsoft Entra ID, Okta) via `docs/config.js` with no client secret exposed in the browser.
- **Per-User CEFR State + Optional Cloud Sync**:
  - Tracks completed pages (`0–600`), vocabulary mastery (`0–600`), quiz accuracy, XP, and streaks per SSO identity (`provider:subject`) in browser storage (`docs/cefr-store.js`), with optional `remoteSyncUrl` in `docs/config.js` for multi-device sync (e.g., Cloudflare Worker / Supabase).

## Curriculum Structure (100 Pages per Level = 600 Pages)

Each level (**A1, A2, B1, B2, C1, C2**) contains **10 Units × 10 Pages = 100 Pages**:
- Bilingual titles, explanations, patterns, memory tips, and examples (EN + DE)
- `EN + DE Mode` vs. `DE Focus (Hover/Tap EN)` toggle
- Color-coded noun genders (`der` blue, `die` rose, `das` emerald) + German `de-DE` audio
- Interactive flashcards, page check quizzes, Grammar Cheat Sheet, and a 2-Minute Level Finder

## Commands

```bash
# Build all 600 static CEFR pages into docs/data/
npm run build:pages

# Run locally on http://localhost:3000
npm start

# Run automated tests
npm test
```

## Deploying to GitHub Pages

1. Push this repository to GitHub on branch `main`.
2. In **Settings → Pages**, set **Source** to **GitHub Actions** (uses `.github/workflows/deploy-pages.yml`) — or serve directly from the `/docs` folder on `main`.
3. (Optional) Edit `docs/config.js` to add your Google or OIDC PKCE `clientId` and set your GitHub Pages URL as the redirect URI.
