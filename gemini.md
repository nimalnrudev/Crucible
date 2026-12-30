# Crucible — Python Basics & Complete Shippable Web App Notes

Last updated: 2026-12-22

## Core Product Alignment

- **Identity & Motto**: Standardized the Crucible motto across the landing page, auth pages, desktop sidebar, mobile header, verification portal, legal views, HTML metadata, and PDF certificate to **"made by learners, forged in the crucible"**.
- **Python Basics Only**: Removed TypeScript, C++, SQL, Tooling, Specialization courses, Arena, Catalog, Crucible Plus subscriptions, key quotas, paywalls, and multi-language runners/adapters.
- **Free Learning Promise**: All 48 lessons, 3 major projects, hints, Socratic guidance, and spaced practice are free (`"Learn free. Pay only for the monitored assessment and verified certificate."`). The only paid step is the final monitored assessment + verified certificate (`$19` one-time after completion).

## Complete Web App Routes & Authentication

- **Routes** (`src/App.tsx`):
  - `/` — **Landing Page** (`src/components/landing/LandingView.tsx`): Beginner-first overview, interactive Lesson `1.1` preview toggle, live 8-unit/48-lesson + 3-project explorer, transparent `$0` vs `$19` pricing, credential lookup, and Privacy/Terms footer links.
  - `/login`, `/signup`, `/forgot-password` — **Full Authentication** (`src/components/auth/AuthView.tsx`, `src/components/auth/SocialAuthButtons.tsx`):
    - **Google, GitHub, and Apple ID OAuth 2.0 / OIDC** (`server/oauth.ts`, `oauth_accounts` + `oauth_states` PKCE tables in `server/db.ts`): Supports real OAuth redirects and callbacks (`/api/auth/oauth/:provider/start`, `/api/auth/oauth/:provider/callback`, Apple `form_post` + JWKS verification) whenever `.env` keys (`GOOGLE_CLIENT_ID`, `GITHUB_CLIENT_ID`, `APPLE_CLIENT_ID`, etc., documented in `.env.example`) are supplied, plus a **Local Development OAuth Preview** dialog when unconfigured so provider sign-in and linking work locally end-to-end without blocking.
    - **Email / `@handle` + Password & Reset**: `scryptSync` + `timingSafeEqual` hashing, `HttpOnly; SameSite=Lax` SQLite sessions, `/forgot-password` token generation (`password_resets` table), plus 1-click `@nimal` Demo Learner preview.
  - `/academy` — **5-Screen Academy** (`Home`, `Lessons`, `Roadmap`, `Practice`, `Certificates`): Preserves the matte-black / molten-orange forge identity and strict per-user isolation across `item_progress`, `workspace_files`, `certificates`, `payment_receipts`, and `oauth_accounts`, plus the **Account & Connected Sign-Ins** modal (`src/components/account/AccountSettingsModal.tsx`) for linking/unlinking Google/GitHub/Apple providers, updating passwords, and viewing receipts.
  - `/verify` & `/verify/:slug` — **Public Credential Verification** (`src/components/verify/VerifyCertificateView.tsx`): Unauthenticated lookup, QR/SHA-256 verification, and PDF download.
  - `/privacy`, `/terms`, and **404 fallback** (`src/components/legal/PublicInfoViews.tsx`), plus SVG flame favicon (`public/favicon.svg`) and `/api/*` JSON 404 guard + IP rate limiting (`server/index.ts`).

## Course Structure & Verification Summary (2026-12-22)

- **8 Units × 6 tiny lessons = 48 lessons** (`3–5 min` each) + **3 Major Projects** (`proj-1`, `proj-2`, `proj-3` with 4 capstone options) + **Final Monitored Assessment + Verified Certificate**.
- `npm run build` (`tsc --noEmit && vite build`): **passed** (`1.94s`, `1,658` modules, `0` TypeScript errors).
- `npm run test:api` (`tests/verify-api.ts`): **passed** (signup, duplicate & bad-password rejections, Google/GitHub/Apple `oauth_accounts` linking & email matching, unlink safety check, password set/change/reset, PKCE state validation, per-user XP/progress isolation, certificate lookup, and session logout).
- `npm run test:runners` (`tests/verify-curriculum.ts`): **passed** (**55/55** runnable Python exercises across all 48 lessons, 3 major projects + 4 capstone options, and Monitored Assessment).
- **Live Browser QA** (`http://localhost:5173/`): **0 console errors**, **0 failed requests (`>= 400`)**, verified Google/GitHub/Apple login buttons & `http://localhost:5173/api/auth/oauth/google/callback` setup guide, Google local sign-in (`Aarav Sharma`), GitHub linking inside Account Settings, Forgot/Reset Password, `/privacy`, `/terms`, `/404`, and `390x844` mobile layout with zero horizontal overflow.
