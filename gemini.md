# Crucible — Python Basics, Supabase Backend & Static Pyodide Web App Notes

Last updated: 2026-12-30

## Core Product Alignment

- **Identity & Motto**: Standardized the Crucible motto across the landing page, auth pages, desktop sidebar, mobile header, verification portal, legal views, HTML metadata, and PDF certificate to **"made by learners, forged in the crucible"**.
- **Python Basics Only**: 8 Units × 6 tiny lessons (`3–5 min` each, `py-u1-1`..`py-u8-6`) + **3 Major Projects** (`proj-1`..`proj-3` with capstone options) + **Monitored Assessment & Verified Certificate**.
- **Free Learning Promise**: All 48 lessons, 3 major projects, hints, Socratic guidance, and spaced practice are free (`"Learn free. Pay only for the monitored assessment and verified certificate."`).

## Static GitHub Pages Build, Supabase & Pyodide Architecture

- **GitHub Pages Routing & Config** (`vite.config.ts`, `src/lib/routing.ts`, `.env.example`, `.env.production`, `.github/workflows/deploy.yml`):
  - Configured Vite `base` subpath to `/Crucible/` (overridable via `VITE_BASE_PATH`) with `githubPagesSpaFallbackPlugin` copying `dist/index.html` to `dist/404.html` and ES Web Worker bundling (`worker: { format: 'es' }`).
  - Frontend Supabase config reads only public `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (`src/lib/supabase.ts`); secret keys (`service_role` / `sb_secret_*`) are never stored or bundled in the repository.
- **Supabase Auth, Progress Sync & Read-Only Certificates** (`src/lib/supabase.ts`, `src/lib/supabaseStore.ts`, `src/App.tsx`):
  - Removed local SQLite auth (`server/db.ts`, `server/oauth.ts`, `src/api/client.ts`, `src/components/auth/SocialAuthButtons.tsx`, `src/components/account/AccountSettingsModal.tsx`, `tests/verify-api.ts`); `server/index.ts` and `server/runners/pythonRunner.ts` remain strictly dev-only utilities and the deployed static site has zero Express backend dependency.
  - Email/password signup, login, confirmation resend, Google OAuth, GitHub OAuth, and password reset (`AuthView.tsx`) use `supabase.auth` (`signUp`, `resend`, `signInWithPassword`, `signInWithOAuth`, `resetPasswordForEmail` redirecting to `/Crucible/reset-password`, `updateUser`, `verifyOtp`, `signOut`, `onAuthStateChange`). Google & GitHub buttons check live `/auth/v1/settings` provider availability before redirecting so unconfigured dashboard providers show a clear setup prompt instead of a raw Supabase JSON error screen, and URL auth callback errors (`error_description` / `otp_expired`) surface cleanly in `AuthView`.
  - Authenticated sessions fall back safely (`createFallbackProfileFromUser`) if Postgres tables are unavailable or pending Step 2 SQL so email-verified or OAuth-authenticated users are never bounced back to `/login`.
  - Progress sync loads and upserts directly to `profiles`, `lesson_progress` (`py-u1-1`..`py-u8-6`), `project_progress` (`proj-1`..`proj-3`), and `user_activity` (XP summed from `lesson_progress`; streaks derived consecutively from `activity_date`), with live `Saving...` / `Saved` / `Couldn't save — Retry` state (`TelemetryHeader.tsx`).
  - Explicit session-only Demo Preview (`src/state/demoStorage.ts`) shows the `"Demo preview — progress is not saved"` banner and offers a one-time merge (`mergeDemoProgressIntoSupabase`) on first signup/login without silently overwriting server progress.
  - Certificates (`src/components/dossier/DossierView.tsx`) are strictly read-only from `certificates`; `/verify` (`src/components/verify/VerifyCertificateView.tsx`) queries the `verify_certificate` Supabase RPC (`verifyCertificatePublicRpc`) and separates missing credentials (`Certificate Not Found`) from missing Step 2 SQL RPC setup (`PGRST202` → `Verification Database Setup Needed`).
- **Lazy In-Browser Pyodide Web Worker** (`src/workers/pyodideWorker.ts`, `src/lib/pyodideRunner.ts`, `src/utils/pythonFeedback.ts`, `src/components/workbench/WorkbenchView.tsx`):
  - Zero Pyodide or CDN requests are loaded on landing or auth routes; Pyodide initializes inside an isolated ES Web Worker (`v0.27.4` from `cdn.jsdelivr.net`) only on the learner's first code run.
  - Enforces an execution timeout (`6000ms` post-ready, `worker.terminate()`) to catch infinite loops cleanly and recover automatically on the next run, sharing `buildPythonHarness` and beginner-friendly error translation with the dev runner.
- **Security Hardening** (`vite.config.ts`, `index.html`, `src/utils/pythonFeedback.ts`, `server/index.ts`, `server/runners/pythonRunner.ts`, `src/utils/certificatePdf.ts`, `.github/workflows/deploy.yml`, `.github/dependabot.yml`):
  - `productionCspPlugin` injects a strict production `<meta http-equiv="Content-Security-Policy">` allowlisting `'self'`, Supabase, and `cdn.jsdelivr.net` with `'wasm-unsafe-eval'` (no `'unsafe-eval'`), alongside `<meta name="referrer" content="strict-origin-when-cross-origin" />`.
  - Shared `resolveSafePythonRelPath` rejects path-traversal segments (`..`), drive letters, and null bytes in both `pyodideWorker.ts` and `pythonRunner.ts`; dev-only Express API restricts CORS to localhost/127.0.0.1 Vite origins; PDF certificates embed canonical `/Crucible/verify/` URLs.
  - `.github/workflows/deploy.yml` pins all GitHub Actions to 40-char immutable commit SHAs, paired with `.github/dependabot.yml` for weekly `npm` and `github-actions` updates.

## Verification Summary (2026-12-30)

- `npm run build` (`tsc --noEmit && vite build`), `npm run test:supabase` (`tests/verify-supabase.ts`), and `npm run test:runners` (`tests/verify-curriculum.ts`, **55/55** Python curriculum exercises) passed on the static production build (`dist/404.html === dist/index.html`, zero `service_role`/`sb_secret_` secrets in repo).
- **Live Static Build Browser QA** (`npx vite preview` at `http://127.0.0.1:4174/Crucible/`, zero Express server running): verified **0** console errors, **0** uncaught JS exceptions, lazy Pyodide load only on first Lesson `1.1` `Run Code` (`19`, `2/2 checks passed`, `10 XP` / `1 day streak`), `while True: pass` infinite-loop timeout recovery (`3.5s` clean restart afterward), `Project 1` Studio Mode execution (`1/3 passed` on starter code), guest `/Crucible/academy` -> `/Crucible/login` redirect, live Supabase `/auth/v1/signup` (`200 OK`), and `390×844` responsive mobile layout with no horizontal overflow.
- **Pending Supabase Dashboard Setup**: Step 2 SQL (`profiles`, `lesson_progress`, `project_progress`, `user_activity`, `certificates`, `verify_certificate` RPC) has not yet been executed on project `uivzwppitjuqvxluqslp` (`/rest/v1/rpc/verify_certificate` returned HTTP `404` `PGRST202` during static QA).
