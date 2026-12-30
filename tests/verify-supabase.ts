import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeStreakFromDates,
  createFallbackProfileFromUser,
  resolveUserDisplayName,
} from '../src/lib/supabaseStore.ts';
import { deriveDemoLessonXp } from '../src/state/demoStorage.ts';
import { humanizeAuthError, humanizeSyncError } from '../src/lib/supabase.ts';
import { resolveSafePythonRelPath } from '../src/utils/pythonFeedback.ts';
import { generateCertificatePdfBytes } from '../src/utils/certificatePdf.ts';

function scanForSecrets(dirOrFiles: string[]) {
  const forbidden = ['service_role', 'sb_secret_'];
  const matches: string[] = [];

  function walk(target: string) {
    if (!fs.existsSync(target)) return;
    const st = fs.statSync(target);
    if (st.isDirectory()) {
      const base = path.basename(target);
      if (['node_modules', 'dist', '.git'].includes(base)) return;
      for (const child of fs.readdirSync(target)) {
        walk(path.join(target, child));
      }
      return;
    }
    const content = fs.readFileSync(target, 'utf8');
    for (const token of forbidden) {
      if (content.includes(token)) {
        // Allow documentation mention or tests/verify-supabase self-scan string
        if (path.basename(target) === 'verify-supabase.ts' || path.basename(target).endsWith('.md')) {
          continue;
        }
        matches.push(`${target} contains ${token}`);
      }
    }
  }

  for (const p of dirOrFiles) {
    walk(path.resolve(process.cwd(), p));
  }
  return matches;
}

function main() {
  console.log('Verifying Supabase store derivations, auth error normalization & repo security hygiene...');

  // 1. Verify zero service_role or sb_secret strings in source, env, or public files
  const bad = scanForSecrets([
    'src',
    'server',
    'public',
    '.github',
    'index.html',
    'package.json',
    'vite.config.ts',
    '.env.local',
    '.env.production',
    '.env.example',
  ]);
  assert.deepEqual(bad, [], `Found forbidden secret tokens: ${bad.join(', ')}`);

  // 2. Verify GitHub Pages SPA 404.html parity generated in dist/
  assert.ok(fs.existsSync(path.resolve(process.cwd(), 'dist', 'index.html')), 'dist/index.html missing');
  assert.ok(fs.existsSync(path.resolve(process.cwd(), 'dist', '404.html')), 'dist/404.html missing');
  const idx = fs.readFileSync(path.resolve(process.cwd(), 'dist', 'index.html'), 'utf8');
  const f404 = fs.readFileSync(path.resolve(process.cwd(), 'dist', '404.html'), 'utf8');
  assert.equal(idx, f404, 'dist/404.html must match dist/index.html for GitHub Pages SPA fallback');
  const expectedBase = process.env.VITE_BASE_PATH || '/Crucible/';
  assert.ok(
    idx.includes(expectedBase),
    `dist/index.html must include Vite base path ${expectedBase}`
  );

  // 3. Verify consecutive streak calculation
  const d = (offsetDays: number) => {
    const dt = new Date();
    dt.setDate(dt.getDate() + offsetDays);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  assert.equal(computeStreakFromDates([]), 0);
  assert.equal(computeStreakFromDates([d(0), d(-1), d(-2), d(-4)]), 3);
  assert.equal(computeStreakFromDates([d(-1), d(-2)]), 2);
  assert.equal(computeStreakFromDates([d(-3)]), 0);

  // 4. Verify derived lesson XP calculation
  const xp = deriveDemoLessonXp({
    'py-u1-1': { itemId: 'py-u1-1', completed: true, attempts: 1, lastPracticedAt: 1, rustLevel: 0, reviewCount: 0, bestScorePct: 100 },
    'py-u7-6': { itemId: 'py-u7-6', completed: true, attempts: 1, lastPracticedAt: 1, rustLevel: 0, reviewCount: 0, bestScorePct: 100 },
    'py-u1-2': { itemId: 'py-u1-2', completed: false, attempts: 2, lastPracticedAt: 1, rustLevel: 0, reviewCount: 0, bestScorePct: 0 },
  });
  assert.equal(xp, 25); // 10 + 15

  // 5. Verify friendly auth messages (no raw provider errors)
  assert.ok(humanizeAuthError('User already registered').includes('already has an account'));
  assert.ok(humanizeAuthError('Invalid login credentials').includes('Incorrect email or password'));
  assert.ok(
    humanizeAuthError('Unsupported provider: provider is not enabled').includes('not turned on')
  );
  assert.ok(humanizeAuthError('Email link is invalid or has expired').includes('expired'));

  // 6. Verify Google/GitHub metadata display name resolution & fallback profile
  const fakeOAuthUser = {
    id: 'user-oauth-1',
    email: 'ada@example.com',
    app_metadata: {},
    aud: 'authenticated',
    created_at: '2026-12-30T00:00:00.000Z',
    user_metadata: { full_name: 'Ada Lovelace' },
  } as Parameters<typeof resolveUserDisplayName>[0];
  assert.equal(resolveUserDisplayName(fakeOAuthUser), 'Ada Lovelace');
  assert.equal(
    resolveUserDisplayName({
      ...fakeOAuthUser,
      user_metadata: { user_name: 'octocat' },
    }),
    'octocat'
  );
  const fallback = createFallbackProfileFromUser(fakeOAuthUser);
  assert.equal(fallback.learner.fullName, 'Ada Lovelace');
  assert.equal(fallback.learner.isDemo, false);

  // 7. Verify production security hardening (CSP, path traversal guards, pinned CI SHAs, PDF verify URL)
  assert.ok(idx.includes('Content-Security-Policy'), 'dist/index.html must include CSP meta tag');
  assert.ok(!idx.includes("'unsafe-eval'"), 'CSP must not permit unsafe-eval');
  assert.ok(idx.includes('name="referrer"'), 'dist/index.html must set referrer meta policy');

  assert.equal(resolveSafePythonRelPath('main.py'), 'main.py');
  assert.equal(resolveSafePythonRelPath('/pkg/helpers.py'), 'pkg/helpers.py');
  assert.throws(() => resolveSafePythonRelPath('../escape.py'));
  assert.throws(() => resolveSafePythonRelPath('sub/../../escape.py'));
  assert.throws(() => resolveSafePythonRelPath('C:\\temp\\bad.py'));
  assert.throws(() => resolveSafePythonRelPath('bad\0.py'));

  const workflowYml = fs.readFileSync(
    path.resolve(process.cwd(), '.github', 'workflows', 'deploy.yml'),
    'utf8'
  );
  const usesLines = workflowYml.match(/uses:\s*\S+/g) || [];
  assert.ok(usesLines.length >= 5, 'deploy.yml must use expected GitHub Actions');
  for (const u of usesLines) {
    assert.match(u, /@[0-9a-f]{40}$/, `Action must be pinned to 40-char commit SHA: ${u}`);
  }

  const samplePdfBytes = generateCertificatePdfBytes({
    id: 'cert-1',
    slug: 'CRB-TEST-1',
    recipientName: 'Ada Lovelace',
    recipientHandle: 'ada',
    courseTitle: 'Python Basics',
    scorePct: 98,
    issuedAt: '2026-12-30T00:00:00.000Z',
    xpTotal: 500,
    signatureSha256: 'a'.repeat(64),
    telemetry: {
      lessonsCompleted: 48,
      projectsCompleted: 3,
      hiddenTestsPassed: 10,
      hiddenTestsTotal: 10,
      completionSeconds: 600,
    },
  });
  const pdfText = new TextDecoder().decode(samplePdfBytes);
  assert.ok(pdfText.includes('/Crucible/verify/CRB-TEST-1'), 'PDF verify URL must match Crucible site');
  assert.ok(!pdfText.includes('crucible.dev'), 'PDF verify URL must not point to legacy domain');

  // 8. Verify clear diagnostic sync error messages (PGRST205, missing GRANT, & RLS 42501)
  assert.ok(
    humanizeSyncError({ code: 'PGRST205', message: "Could not find the table 'public.profiles' in the schema cache" }).includes('Step 2 SQL')
  );
  assert.ok(
    humanizeSyncError({ code: '42501', message: 'permission denied for table profiles' }).includes('permissions missing')
  );
  assert.ok(
    humanizeSyncError({ code: '42501', message: 'new row violates row-level security policy' }).includes('RLS policy')
  );

  console.log('ALL SUPABASE CLIENT, BASE PATH & SECURITY CHECKS PASSED!');
}

main();
