import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  authenticateUser,
  changeUserPassword,
  completePasswordReset,
  consumeOAuthState,
  createDemoSession,
  createOAuthState,
  createPasswordResetRequest,
  deleteSession,
  getCertificateBySlug,
  getUserIdFromSession,
  getUserProfile,
  loadWorkspaceFiles,
  recordAssessmentCheckout,
  recordAssessmentPass,
  recordItemFail,
  recordItemPass,
  recordPracticeReview,
  registerUser,
  resetUserProgress,
  saveWorkspaceFiles,
  signInOrLinkOAuth,
  unlinkOAuthAccount,
  updateLearnerControls,
} from './db.ts';
import { dispatchExecution } from './executeDispatcher.ts';
import { generateSocraticHint } from './mentor/socraticEngine.ts';
import {
  buildAuthorizeUrl,
  exchangeOAuthCallback,
  generatePkcePair,
  getOAuthProviderStatuses,
  isProviderConfigured,
} from './oauth.ts';
import { ALL_ITEMS_MAP, CAPSTONE_OPTIONS, MONITORED_ASSESSMENT } from '../src/data/courses/pythonCourse.ts';
import type { OAuthProviderId, ProjectFile, RunExecutionResult } from '../src/types/curriculum.ts';

if (fs.existsSync(path.resolve(process.cwd(), '.env'))) {
  try {
    process.loadEnvFile?.();
  } catch {
    // Ignore malformed optional .env
  }
}

const app = express();
const PORT = Number(process.env.PORT || 4010);
const SESSION_COOKIE = 'crucible_session';
const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const VALID_PROVIDERS = new Set<OAuthProviderId>(['google', 'github', 'apple']);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: false }));

// Simple per-IP sliding window rate limiter
function createRateLimiter(maxRequests: number, windowMs = 60_000) {
  const hits = new Map<string, number[]>();
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = req.ip || '127.0.0.1';
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((ts) => now - ts < windowMs);
    recent.push(now);
    hits.set(ip, recent);
    if (recent.length > maxRequests) {
      res.status(429).json({ error: 'Too many requests — pause a moment and try again.' });
      return;
    }
    next();
  };
}

const authRateLimit = createRateLimiter(80, 60_000);
const execRateLimit = createRateLimiter(90, 60_000);

function resolvePublicBaseUrl(req: express.Request): string {
  if (process.env.PUBLIC_BASE_URL) {
    return process.env.PUBLIC_BASE_URL.replace(/\/+$/, '');
  }
  const origin = req.headers.origin;
  if (typeof origin === 'string' && origin.startsWith('http')) {
    return origin.replace(/\/+$/, '');
  }
  const referer = req.headers.referer;
  if (typeof referer === 'string' && referer.startsWith('http')) {
    try {
      return new URL(referer).origin;
    } catch {
      // ignore invalid referer
    }
  }
  const fwdHost = req.get('x-forwarded-host') || req.get('host') || 'localhost:5173';
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  return `${proto}://${fwdHost}`;
}

function readSessionToken(req: express.Request): string | null {
  const raw = req.headers.cookie;
  if (!raw) return null;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key === SESSION_COOKIE) return decodeURIComponent(val);
  }
  return null;
}

function setSessionCookie(res: express.Response, token: string) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_MS,
  });
}

interface AuthedRequest extends express.Request {
  userId?: string;
}

function requireAuth(req: AuthedRequest, res: express.Response, next: express.NextFunction) {
  const token = readSessionToken(req);
  const userId = getUserIdFromSession(token);
  if (!userId) {
    res.status(401).json({ error: 'Please sign in to access the Crucible Academy.' });
    return;
  }
  req.userId = userId;
  next();
}

function resolveItemSpec(itemId: string, optionId?: string) {
  const item = ALL_ITEMS_MAP[itemId];
  if (!item) return null;

  if (item.kind === 'lesson' && item.beginner) {
    const w = item.beginner.writeStep;
    return {
      item,
      optionKey: 'default',
      starterFiles: [{ path: 'main.py', language: 'python' as const, role: 'source' as const, content: w.starterCode }],
      visibleTests: w.visibleTests,
      hiddenTests: w.hiddenTests,
      hints: [w.hint],
      commonMistakes: w.commonMistakes,
    };
  }

  let studio = item.studio;
  let optionKey = 'default';
  if (item.id === 'proj-3' && item.capstoneOptions && item.capstoneOptions.length > 0) {
    const chosen = item.capstoneOptions.find((o) => o.id === optionId) || item.capstoneOptions[0];
    studio = chosen.studio;
    optionKey = chosen.id;
  }

  return {
    item,
    optionKey,
    starterFiles: studio?.files || [],
    visibleTests: studio?.visibleTests || '',
    hiddenTests: studio?.hiddenTests || '',
    hints: studio?.hints || [],
    commonMistakes: undefined,
  };
}

// Public endpoints
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'crucible-python-api', runtime: `node ${process.version}` });
});

app.get('/api/auth/me', (req, res) => {
  const token = readSessionToken(req);
  const userId = getUserIdFromSession(token);
  if (!userId) {
    res.json({ authenticated: false, profile: null });
    return;
  }
  try {
    res.json({ authenticated: true, profile: getUserProfile(userId) });
  } catch {
    deleteSession(token);
    res.clearCookie(SESSION_COOKIE, { path: '/' });
    res.json({ authenticated: false, profile: null });
  }
});

app.post('/api/auth/register', authRateLimit, (req, res) => {
  const { fullName = '', handle = '', email = '', password = '' } = req.body as {
    fullName?: string;
    handle?: string;
    email?: string;
    password?: string;
  };
  const result = registerUser({ fullName, handle, email, password });
  if ('error' in result) {
    res.status(400).json({ error: result.error });
    return;
  }
  setSessionCookie(res, result.token);
  res.status(201).json({ authenticated: true, profile: result.profile });
});

app.post('/api/auth/login', authRateLimit, (req, res) => {
  const { identifier = '', password = '' } = req.body as {
    identifier?: string;
    password?: string;
  };
  const result = authenticateUser({ identifier, password });
  if ('error' in result) {
    res.status(401).json({ error: result.error });
    return;
  }
  setSessionCookie(res, result.token);
  res.json({ authenticated: true, profile: result.profile });
});

app.post('/api/auth/demo', authRateLimit, (_req, res) => {
  const result = createDemoSession();
  setSessionCookie(res, result.token);
  res.json({ authenticated: true, profile: result.profile });
});

app.post('/api/auth/logout', (req, res) => {
  const token = readSessionToken(req);
  deleteSession(token);
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  res.json({ ok: true });
});

// Password Reset & Change Password
app.post('/api/auth/forgot-password', authRateLimit, (req, res) => {
  const { identifier = '' } = (req.body || {}) as { identifier?: string };
  if (!identifier.trim()) {
    res.status(400).json({ error: 'Enter your email address or @handle.' });
    return;
  }
  const { resetToken } = createPasswordResetRequest(identifier);
  // In local environments without SMTP configured, return devResetToken so reset flow works end-to-end
  const hasSmtp = Boolean(process.env.SMTP_HOST);
  res.json({
    ok: true,
    message: 'If an account matches that email/handle, reset instructions are ready below.',
    ...(resetToken && !hasSmtp ? { devResetToken: resetToken } : {}),
  });
});

app.post('/api/auth/reset-password', authRateLimit, (req, res) => {
  const { token = '', newPassword = '' } = (req.body || {}) as { token?: string; newPassword?: string };
  const result = completePasswordReset(token, newPassword);
  if ('error' in result) {
    res.status(400).json({ error: result.error });
    return;
  }
  setSessionCookie(res, result.sessionToken);
  res.json({ authenticated: true, profile: result.profile });
});

app.post('/api/auth/change-password', requireAuth, (req: AuthedRequest, res) => {
  const { currentPassword = '', newPassword = '' } = (req.body || {}) as {
    currentPassword?: string;
    newPassword?: string;
  };
  const result = changeUserPassword(req.userId!, currentPassword, newPassword);
  if ('error' in result) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json({ profile: result.profile });
});

// Social OAuth 2.0 / OIDC (Google, GitHub, Apple)
app.get('/api/auth/oauth/providers', (req, res) => {
  res.json({ providers: getOAuthProviderStatuses(resolvePublicBaseUrl(req)) });
});

app.get('/api/auth/oauth/:provider/start', authRateLimit, (req, res) => {
  const provider = String(req.params.provider) as OAuthProviderId;
  if (!VALID_PROVIDERS.has(provider)) {
    res.status(400).json({ error: `Unsupported OAuth provider ${provider}` });
    return;
  }
  if (!isProviderConfigured(provider)) {
    res.redirect(`/login?oauthUnconfigured=${encodeURIComponent(provider)}`);
    return;
  }
  const activeUserId = getUserIdFromSession(readSessionToken(req));
  const { codeVerifier, codeChallenge } = generatePkcePair();
  const state = createOAuthState({ provider, codeVerifier, linkUserId: activeUserId });
  const callbackUrl = `${resolvePublicBaseUrl(req)}/api/auth/oauth/${provider}/callback`;
  res.redirect(buildAuthorizeUrl({ provider, state, codeChallenge, callbackUrl }));
});

async function handleRealOAuthCallback(
  req: express.Request,
  res: express.Response,
  provider: OAuthProviderId,
  payload: Record<string, string | undefined>
) {
  if (payload.error) {
    res.redirect(`/login?oauthError=${encodeURIComponent(payload.error_description || payload.error)}`);
    return;
  }
  const code = String(payload.code || '');
  const state = String(payload.state || '');
  if (!code || !state) {
    res.redirect('/login?oauthError=Missing+OAuth+authorization+code.');
    return;
  }
  const stateRecord = consumeOAuthState(state, provider);
  if (!stateRecord) {
    res.redirect('/login?oauthError=Expired+or+invalid+OAuth+session.+Please+try+again.');
    return;
  }
  try {
    const callbackUrl = `${resolvePublicBaseUrl(req)}/api/auth/oauth/${provider}/callback`;
    const identity = await exchangeOAuthCallback({
      provider,
      code,
      codeVerifier: stateRecord.codeVerifier,
      callbackUrl,
      appleUserJson: payload.user,
    });
    const signed = signInOrLinkOAuth({
      ...identity,
      linkToUserId: stateRecord.linkUserId,
    });
    if ('error' in signed) {
      res.redirect(`/login?oauthError=${encodeURIComponent(signed.error)}`);
      return;
    }
    setSessionCookie(res, signed.token);
    res.redirect('/academy');
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'OAuth login failed';
    res.redirect(`/login?oauthError=${encodeURIComponent(msg)}`);
  }
}

app.get('/api/auth/oauth/:provider/callback', authRateLimit, async (req, res) => {
  const provider = String(req.params.provider) as OAuthProviderId;
  if (!VALID_PROVIDERS.has(provider)) {
    res.redirect('/login?oauthError=Unsupported+provider');
    return;
  }
  await handleRealOAuthCallback(req, res, provider, req.query as Record<string, string | undefined>);
});

app.post('/api/auth/oauth/apple/callback', authRateLimit, async (req, res) => {
  await handleRealOAuthCallback(req, res, 'apple', (req.body || {}) as Record<string, string | undefined>);
});

// Local Dev OAuth Preview (strictly blocked whenever real provider keys exist)
app.post('/api/auth/oauth/local-callback', authRateLimit, (req, res) => {
  const { provider, email = '', displayName = '' } = (req.body || {}) as {
    provider?: OAuthProviderId;
    email?: string;
    displayName?: string;
  };
  if (!provider || !VALID_PROVIDERS.has(provider)) {
    res.status(400).json({ error: 'Choose Google, GitHub, or Apple.' });
    return;
  }
  if (isProviderConfigured(provider)) {
    res.status(403).json({
      error: `${provider} is configured with real credentials — use the live OAuth flow instead.`,
    });
    return;
  }
  const cleanEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    res.status(400).json({ error: 'Enter a valid email address for the local provider identity.' });
    return;
  }
  const cleanName = displayName.trim() || cleanEmail.split('@')[0];
  const activeUserId = getUserIdFromSession(readSessionToken(req));
  const result = signInOrLinkOAuth({
    provider,
    providerUserId: `local-${provider}-${cleanEmail}`,
    email: cleanEmail,
    displayName: cleanName,
    preferredHandle: cleanEmail.split('@')[0],
    linkToUserId: activeUserId,
  });
  if ('error' in result) {
    res.status(400).json({ error: result.error });
    return;
  }
  setSessionCookie(res, result.token);
  res.json({ authenticated: true, profile: result.profile });
});

app.delete('/api/auth/oauth/:provider', requireAuth, (req: AuthedRequest, res) => {
  const provider = String(req.params.provider) as OAuthProviderId;
  if (!VALID_PROVIDERS.has(provider)) {
    res.status(400).json({ error: 'Invalid provider' });
    return;
  }
  const result = unlinkOAuthAccount(req.userId!, provider);
  if ('error' in result) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json({ profile: result.profile });
});

app.get('/api/verify/:slug', (req, res) => {
  const certificate = getCertificateBySlug(req.params.slug);
  if (!certificate) {
    res.status(404).json({ valid: false, error: 'No verified Crucible certificate found with that ID.' });
    return;
  }
  res.json({ valid: true, certificate });
});

// Authenticated Academy endpoints
app.get('/api/profile', requireAuth, (req: AuthedRequest, res) => {
  res.json(getUserProfile(req.userId!));
});

app.patch('/api/profile', requireAuth, (req: AuthedRequest, res) => {
  const updated = updateLearnerControls(req.userId!, req.body || {});
  res.json(updated);
});

app.post('/api/profile/reset', requireAuth, (req: AuthedRequest, res) => {
  const reset = resetUserProgress(req.userId!);
  res.json({ profile: reset });
});

app.get('/api/workspace/:itemId', requireAuth, (req: AuthedRequest, res) => {
  const optionId = typeof req.query.optionId === 'string' ? req.query.optionId : undefined;
  const resolved = resolveItemSpec(String(req.params.itemId), optionId);
  if (!resolved) {
    res.status(404).json({ error: `Unknown item ${req.params.itemId}` });
    return;
  }
  const saved = loadWorkspaceFiles(req.userId!, resolved.item.id, resolved.optionKey);
  const pathsMatch =
    Boolean(saved) &&
    saved!.length === resolved.starterFiles.length &&
    saved!.every((f, idx) => f.path === resolved.starterFiles[idx]?.path);

  res.json({
    itemId: resolved.item.id,
    optionId: resolved.optionKey,
    files: pathsMatch && saved ? saved : resolved.starterFiles,
    isSaved: pathsMatch,
  });
});

app.put('/api/workspace/:itemId', requireAuth, (req: AuthedRequest, res) => {
  const { files, optionId } = req.body as { files: ProjectFile[]; optionId?: string };
  const resolved = resolveItemSpec(String(req.params.itemId), optionId);
  if (!resolved) {
    res.status(404).json({ error: `Unknown item ${req.params.itemId}` });
    return;
  }
  saveWorkspaceFiles(req.userId!, resolved.item.id, resolved.optionKey, files);
  res.json({ ok: true });
});

app.post('/api/execute', requireAuth, execRateLimit, async (req: AuthedRequest, res) => {
  try {
    const userId = req.userId!;
    const { itemId, optionId, files, skipHidden = false } = req.body as {
      itemId: string;
      optionId?: string;
      files: ProjectFile[];
      skipHidden?: boolean;
    };

    const resolved = resolveItemSpec(itemId, optionId);
    if (!resolved) {
      res.status(404).json({ error: `Unknown learning item ${itemId}` });
      return;
    }

    saveWorkspaceFiles(userId, resolved.item.id, resolved.optionKey, files);

    const execution = await dispatchExecution({
      files,
      visibleTests: resolved.visibleTests,
      hiddenTests: resolved.hiddenTests,
      skipHidden,
      commonMistakes: resolved.commonMistakes,
    });

    let profile = getUserProfile(userId);
    if (execution.ok && !skipHidden) {
      profile = recordItemPass({
        userId,
        itemId: resolved.item.id,
        xpReward: resolved.item.xpReward,
        scorePct: 100,
        source: 'lesson',
      });
    } else if (!execution.ok) {
      recordItemFail(userId, resolved.item.id);
      profile = getUserProfile(userId);
    }

    res.json({ execution, profile });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

app.post('/api/practice/review', requireAuth, (req: AuthedRequest, res) => {
  const { itemId } = req.body as { itemId: string };
  const item = ALL_ITEMS_MAP[itemId];
  if (!item) {
    res.status(404).json({ error: `Unknown lesson ${itemId}` });
    return;
  }
  res.json({ profile: recordPracticeReview(req.userId!, itemId) });
});

app.post('/api/mentor/ask', requireAuth, (req: AuthedRequest, res) => {
  const { itemId, optionId, question, files, lastResult, hintIndex = 0 } = req.body as {
    itemId: string;
    optionId?: string;
    question: string;
    files: ProjectFile[];
    lastResult?: RunExecutionResult | null;
    hintIndex?: number;
  };
  const resolved = resolveItemSpec(itemId, optionId);
  if (!resolved) {
    res.status(404).json({ error: `Unknown item ${itemId}` });
    return;
  }
  const reply = generateSocraticHint({
    question,
    files,
    lastResult,
    hints: resolved.hints,
    hintIndex,
  });
  res.json({ reply, profile: getUserProfile(req.userId!) });
});

function handleAssessmentCheckout(req: AuthedRequest, res: express.Response) {
  const userId = req.userId!;
  const profile = getUserProfile(userId);
  if (!profile.assessmentUnlocked) {
    res.status(400).json({
      error: 'Complete all 48 lessons and 3 major projects before purchasing the monitored assessment.',
    });
    return;
  }
  const { methodLabel } = (req.body || {}) as { methodLabel?: string };
  const updated = recordAssessmentCheckout(userId, methodLabel || 'Card •••• 4242 (One-Time)');
  res.json({ profile: updated });
}

app.post('/api/assessment/checkout', requireAuth, handleAssessmentCheckout);
app.post('/api/assessment/unlock-fee', requireAuth, handleAssessmentCheckout);

app.post('/api/assessment/submit', requireAuth, execRateLimit, async (req: AuthedRequest, res) => {
  try {
    const userId = req.userId!;
    const profile = getUserProfile(userId);
    if (!profile.assessmentUnlocked) {
      res.status(400).json({ error: 'Finish all 48 lessons and 3 projects first.' });
      return;
    }
    if (!profile.assessmentPaid) {
      res.status(402).json({ error: 'Complete monitored assessment checkout first.' });
      return;
    }
    const { files, completionSeconds = 300 } = req.body as {
      files: ProjectFile[];
      completionSeconds?: number;
    };
    const execution = await dispatchExecution({
      files,
      visibleTests: MONITORED_ASSESSMENT.visibleTests,
      hiddenTests: MONITORED_ASSESSMENT.hiddenTests,
    });
    const scorePct =
      execution.totalCount > 0 ? Math.round((execution.passedCount / execution.totalCount) * 100) : 0;

    const updated = execution.ok
      ? recordAssessmentPass(userId, {
          scorePct,
          hiddenPassed: execution.hiddenPassed || execution.passedCount,
          hiddenTotal: execution.hiddenTotal || execution.totalCount,
          completionSeconds,
        })
      : getUserProfile(userId);

    res.json({ execution, profile: updated });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

app.get('/api/capstone-options', (_req, res) => {
  res.json(CAPSTONE_OPTIONS.map((o) => ({ id: o.id, title: o.title, tagline: o.tagline })));
});

// Prevent API paths from falling through to HTML SPA fallback
app.use('/api/{*splat}', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Crucible Python API listening on http://127.0.0.1:${PORT}`);
});
