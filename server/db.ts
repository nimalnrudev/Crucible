import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  ASSESSMENT_PRICE_USD,
  COURSE_TITLE,
  DEFAULT_LEARNER,
  ORDERED_LESSON_IDS,
  PROJECT_IDS,
  TOTAL_LESSONS,
  TOTAL_PROJECTS,
} from '../src/data/courses/courseStructure.ts';
import type {
  CrucibleProfileState,
  ItemProgressRecord,
  LinkedOAuthAccount,
  OAuthProviderId,
  PaymentReceipt,
  ProjectFile,
  VerificationCertificate,
} from '../src/types/curriculum.ts';

const SCHEMA_VERSION = 'crucible-py-v3';
const DEMO_USER_ID = DEFAULT_LEARNER.id;
const DEMO_EMAIL = DEFAULT_LEARNER.email || 'nimal@crucible.dev';
const DEMO_PASSWORD = 'crucible-demo';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const DB_DIR = path.resolve(process.cwd(), '.anvil-data');
fs.mkdirSync(DB_DIR, { recursive: true });
const DB_PATH = path.join(DB_DIR, 'anvil.db');
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS meta (
    k TEXT PRIMARY KEY,
    v TEXT NOT NULL
  );
`);

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const originalBuf = Buffer.from(originalHex, 'hex');
  if (derivedBuf.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, originalBuf);
}

function createV3Tables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      handle TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      cohort_label TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      xp INTEGER NOT NULL DEFAULT 0,
      streak_days INTEGER NOT NULL DEFAULT 1,
      time_decay_offset_days INTEGER NOT NULL DEFAULT 0,
      selected_capstone_option_id TEXT NOT NULL DEFAULT 'cap-habit',
      assessment_paid INTEGER NOT NULL DEFAULT 0,
      assessment_passed INTEGER NOT NULL DEFAULT 0,
      assessment_score_pct INTEGER NOT NULL DEFAULT 0,
      sync_revision INTEGER NOT NULL DEFAULT 1,
      last_synced_from TEXT NOT NULL DEFAULT 'lesson'
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS item_progress (
      user_id TEXT NOT NULL,
      item_id TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      attempts INTEGER NOT NULL DEFAULT 0,
      last_practiced_at INTEGER NOT NULL,
      review_count INTEGER NOT NULL DEFAULT 0,
      best_score_pct INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, item_id)
    );

    CREATE TABLE IF NOT EXISTS workspace_files (
      user_id TEXT NOT NULL,
      item_id TEXT NOT NULL,
      option_id TEXT NOT NULL DEFAULT 'default',
      files_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL,
      PRIMARY KEY (user_id, item_id, option_id)
    );

    CREATE TABLE IF NOT EXISTS certificates (
      slug TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payment_receipts (
      receipt_id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      amount_usd TEXT NOT NULL,
      method_label TEXT NOT NULL,
      paid_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS oauth_accounts (
      provider TEXT NOT NULL,
      provider_user_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      display_name TEXT NOT NULL,
      linked_at TEXT NOT NULL,
      PRIMARY KEY (provider, provider_user_id)
    );

    CREATE TABLE IF NOT EXISTS oauth_states (
      state TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      code_verifier TEXT NOT NULL,
      link_user_id TEXT,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
  `);
}

function ensureV3Schema() {
  const row = db.prepare("SELECT v FROM meta WHERE k = 'schema_version'").get() as { v: string } | undefined;
  if (row?.v === SCHEMA_VERSION) {
    createV3Tables();
    return;
  }

  // Snapshot existing v2 learner data seamlessly if present before upgrading tables
  let legacyLearner: Record<string, unknown> | undefined;
  let legacyProgress: Array<Record<string, unknown>> = [];
  let legacyWorkspaces: Array<Record<string, unknown>> = [];
  let legacyCerts: Array<Record<string, unknown>> = [];

  if (row?.v === 'crucible-py-v2') {
    try {
      legacyLearner = db.prepare('SELECT * FROM learner_state WHERE id = 1').get() as Record<string, unknown> | undefined;
      legacyProgress = db.prepare('SELECT * FROM item_progress').all() as Array<Record<string, unknown>>;
      legacyWorkspaces = db.prepare('SELECT * FROM workspace_files').all() as Array<Record<string, unknown>>;
      legacyCerts = db.prepare('SELECT * FROM certificates').all() as Array<Record<string, unknown>>;
    } catch {
      legacyLearner = undefined;
    }
  }

  db.exec(`
    DROP TABLE IF EXISTS user_state;
    DROP TABLE IF EXISTS node_progress;
    DROP TABLE IF EXISTS dossiers;
    DROP TABLE IF EXISTS learner_state;
    DROP TABLE IF EXISTS item_progress;
    DROP TABLE IF EXISTS workspace_files;
    DROP TABLE IF EXISTS certificates;
    DROP TABLE IF EXISTS users;
    DROP TABLE IF EXISTS sessions;
    DROP TABLE IF EXISTS payment_receipts;
  `);

  createV3Tables();

  if (legacyLearner) {
    const now = Date.now();
    db.prepare(`
      INSERT INTO users (
        id, full_name, handle, email, cohort_label, password_hash, is_demo, created_at,
        xp, streak_days, time_decay_offset_days, selected_capstone_option_id,
        assessment_paid, assessment_passed, assessment_score_pct, sync_revision, last_synced_from
      ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      DEMO_USER_ID,
      String(legacyLearner.full_name || DEFAULT_LEARNER.fullName),
      String(legacyLearner.handle || DEFAULT_LEARNER.handle),
      DEMO_EMAIL,
      String(legacyLearner.cohort_label || DEFAULT_LEARNER.cohortLabel),
      hashPassword(DEMO_PASSWORD),
      now,
      Number(legacyLearner.xp ?? 20),
      Number(legacyLearner.streak_days ?? 2),
      Number(legacyLearner.time_decay_offset_days ?? 0),
      String(legacyLearner.selected_capstone_option_id || 'cap-habit'),
      Number(legacyLearner.assessment_paid ?? 0),
      Number(legacyLearner.assessment_passed ?? 0),
      Number(legacyLearner.assessment_score_pct ?? 0),
      Number(legacyLearner.sync_revision ?? 1),
      String(legacyLearner.last_synced_from || 'lesson')
    );

    const insProg = db.prepare(`
      INSERT OR IGNORE INTO item_progress
      (user_id, item_id, completed, attempts, last_practiced_at, review_count, best_score_pct)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of legacyProgress) {
      insProg.run(
        DEMO_USER_ID,
        String(p.item_id),
        Number(p.completed || 0),
        Number(p.attempts || 0),
        Number(p.last_practiced_at || now),
        Number(p.review_count || 0),
        Number(p.best_score_pct || 0)
      );
    }

    const insWs = db.prepare(`
      INSERT OR IGNORE INTO workspace_files (user_id, item_id, option_id, files_json, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const ws of legacyWorkspaces) {
      insWs.run(
        DEMO_USER_ID,
        String(ws.item_id),
        String(ws.option_id || 'default'),
        String(ws.files_json),
        Number(ws.updated_at || now)
      );
    }

    const insCert = db.prepare(`
      INSERT OR IGNORE INTO certificates (slug, user_id, payload_json, created_at)
      VALUES (?, ?, ?, ?)
    `);
    for (const cert of legacyCerts) {
      insCert.run(String(cert.slug), DEMO_USER_ID, String(cert.payload_json), Number(cert.created_at || now));
    }

    if (Boolean(legacyLearner.assessment_paid)) {
      db.prepare(`
        INSERT OR IGNORE INTO payment_receipts (receipt_id, user_id, amount_usd, method_label, paid_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        `rcp-demo-${now.toString(36)}`,
        DEMO_USER_ID,
        ASSESSMENT_PRICE_USD,
        'Monitored Assessment Pass (Demo)',
        new Date(now).toISOString()
      );
    }
  }

  db.prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('schema_version', ?)").run(SCHEMA_VERSION);
}

function seedDemoUserIfMissing() {
  const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(DEMO_USER_ID);
  if (existing) return;

  const now = Date.now();
  const dayMs = 86400 * 1000;

  db.prepare(`
    INSERT INTO users (
      id, full_name, handle, email, cohort_label, password_hash, is_demo, created_at,
      xp, streak_days, time_decay_offset_days, selected_capstone_option_id,
      assessment_paid, assessment_passed, assessment_score_pct, sync_revision, last_synced_from
    ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, 20, 2, 0, 'cap-habit', 0, 0, 0, 1, 'lesson')
  `).run(
    DEMO_USER_ID,
    DEFAULT_LEARNER.fullName,
    DEFAULT_LEARNER.handle,
    DEMO_EMAIL,
    DEFAULT_LEARNER.cohortLabel,
    hashPassword(DEMO_PASSWORD),
    now
  );

  const insertProg = db.prepare(`
    INSERT OR IGNORE INTO item_progress
    (user_id, item_id, completed, attempts, last_practiced_at, review_count, best_score_pct)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertProg.run(DEMO_USER_ID, 'py-u1-1', 1, 1, now - 10 * dayMs, 0, 100);
  insertProg.run(DEMO_USER_ID, 'py-u1-2', 1, 1, now - 1 * dayMs, 0, 100);
}

ensureV3Schema();
seedDemoUserIfMissing();

export function computeRustLevel(lastPracticedAt: number, completed: boolean, offsetDays: number): number {
  if (!completed) return 0;
  const elapsedDays = (Date.now() - lastPracticedAt) / (86400 * 1000) + offsetDays;
  if (elapsedDays <= 7) return 0;
  return Math.min(100, Math.round((elapsedDays - 7) * 5));
}

export function createSessionForUser(userId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  db.prepare('INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(
    token,
    userId,
    now,
    now + SESSION_TTL_MS
  );
  return token;
}

export function getUserIdFromSession(token: string | null | undefined): string | null {
  if (!token) return null;
  const row = db
    .prepare('SELECT user_id, expires_at FROM sessions WHERE token = ?')
    .get(token) as { user_id: string; expires_at: number } | undefined;
  if (!row) return null;
  if (row.expires_at < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return row.user_id;
}

export function deleteSession(token: string | null | undefined) {
  if (!token) return;
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export function registerUser(input: {
  fullName: string;
  handle: string;
  email: string;
  password: string;
}): { token: string; profile: CrucibleProfileState } | { error: string } {
  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();
  const rawHandle = input.handle.trim().toLowerCase().replace(/^@+/, '').replace(/[^a-z0-9_-]/g, '');
  const password = input.password;

  if (fullName.length < 2) {
    return { error: 'Enter your full name (at least 2 characters) for your learning profile.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (rawHandle.length < 2) {
    return { error: 'Choose a handle with at least 2 letters or numbers.' };
  }
  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters.' };
  }

  const emailTaken = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(email);
  if (emailTaken) {
    return { error: 'An account with that email already exists. Try signing in instead.' };
  }
  const handleTaken = db.prepare('SELECT id FROM users WHERE LOWER(handle) = ?').get(rawHandle);
  if (handleTaken) {
    return { error: `Handle @${rawHandle} is already taken. Try adding a number or initial.` };
  }

  const userId = `learner-${crypto.randomUUID()}`;
  const now = Date.now();
  db.prepare(`
    INSERT INTO users (
      id, full_name, handle, email, cohort_label, password_hash, is_demo, created_at,
      xp, streak_days, time_decay_offset_days, selected_capstone_option_id,
      assessment_paid, assessment_passed, assessment_score_pct, sync_revision, last_synced_from
    ) VALUES (?, ?, ?, ?, ?, ?, 0, ?, 0, 1, 0, 'cap-habit', 0, 0, 0, 1, 'profile')
  `).run(
    userId,
    fullName,
    rawHandle,
    email,
    'Python Basics · Self-Paced',
    hashPassword(password),
    now
  );

  const token = createSessionForUser(userId);
  return { token, profile: getUserProfile(userId) };
}

export function authenticateUser(input: {
  identifier: string;
  password: string;
}): { token: string; profile: CrucibleProfileState } | { error: string } {
  const cleanId = input.identifier.trim().toLowerCase().replace(/^@+/, '');
  if (!cleanId || !input.password) {
    return { error: 'Enter your email (or @handle) and password.' };
  }

  const userRow = db
    .prepare('SELECT id, password_hash FROM users WHERE LOWER(email) = ? OR LOWER(handle) = ? LIMIT 1')
    .get(cleanId, cleanId) as { id: string; password_hash: string } | undefined;

  if (!userRow || !verifyPassword(input.password, userRow.password_hash)) {
    return { error: 'Incorrect email/handle or password. Please check and try again.' };
  }

  const token = createSessionForUser(userRow.id);
  return { token, profile: getUserProfile(userRow.id) };
}

export function createDemoSession(): { token: string; profile: CrucibleProfileState } {
  seedDemoUserIfMissing();
  const token = createSessionForUser(DEMO_USER_ID);
  return { token, profile: getUserProfile(DEMO_USER_ID) };
}

export function getUserProfile(userId: string = DEMO_USER_ID): CrucibleProfileState {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as
    | Record<string, unknown>
    | undefined;

  if (!row) {
    throw new Error(`Unknown learner ${userId}`);
  }

  const offsetDays = Number(row.time_decay_offset_days || 0);
  const progressRows = db
    .prepare('SELECT * FROM item_progress WHERE user_id = ?')
    .all(userId) as Array<Record<string, unknown>>;
  const progress: Record<string, ItemProgressRecord> = {};

  for (const r of progressRows) {
    const completed = Boolean(r.completed);
    const lastPracticedAt = Number(r.last_practiced_at);
    progress[String(r.item_id)] = {
      itemId: String(r.item_id),
      completed,
      attempts: Number(r.attempts),
      lastPracticedAt,
      rustLevel: computeRustLevel(lastPracticedAt, completed, offsetDays),
      reviewCount: Number(r.review_count),
      bestScorePct: Number(r.best_score_pct),
    };
  }

  const lessonsDone = ORDERED_LESSON_IDS.filter((id) => progress[id]?.completed).length;
  const projectsDone = PROJECT_IDS.filter((id) => progress[id]?.completed).length;
  const assessmentUnlocked = lessonsDone >= TOTAL_LESSONS && projectsDone >= TOTAL_PROJECTS;

  const certRow = db
    .prepare('SELECT payload_json FROM certificates WHERE user_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(userId) as { payload_json: string } | undefined;

  const receiptRows = db
    .prepare('SELECT receipt_id, amount_usd, method_label, paid_at FROM payment_receipts WHERE user_id = ? ORDER BY paid_at DESC')
    .all(userId) as Array<{ receipt_id: string; amount_usd: string; method_label: string; paid_at: string }>;

  const paymentReceipts: PaymentReceipt[] = receiptRows.map((r) => ({
    receiptId: r.receipt_id,
    amountUsd: r.amount_usd,
    methodLabel: r.method_label,
    paidAt: r.paid_at,
  }));
  const paymentReceipt: PaymentReceipt | null = paymentReceipts[0] || null;

  const oauthRows = db
    .prepare('SELECT provider, email, display_name, linked_at FROM oauth_accounts WHERE user_id = ? ORDER BY linked_at ASC')
    .all(userId) as Array<{
    provider: OAuthProviderId;
    email: string;
    display_name: string;
    linked_at: string;
  }>;

  const linkedProviders: LinkedOAuthAccount[] = oauthRows.map((o) => ({
    provider: o.provider,
    email: o.email,
    displayName: o.display_name,
    linkedAt: o.linked_at,
  }));

  return {
    learner: {
      id: String(row.id),
      fullName: String(row.full_name),
      handle: String(row.handle),
      email: String(row.email),
      cohortLabel: String(row.cohort_label),
      isDemo: Boolean(row.is_demo),
      hasPassword: Boolean(row.password_hash),
      linkedProviders,
    },
    xp: Number(row.xp),
    streakDays: Number(row.streak_days),
    timeDecayOffsetDays: offsetDays,
    selectedCapstoneOptionId: String(row.selected_capstone_option_id || 'cap-habit'),
    assessmentUnlocked,
    assessmentPaid: Boolean(row.assessment_paid),
    assessmentPassed: Boolean(row.assessment_passed),
    assessmentScorePct: Number(row.assessment_score_pct || 0),
    paymentReceipt,
    paymentReceipts,
    progress,
    certificate: certRow ? (JSON.parse(certRow.payload_json) as VerificationCertificate) : null,
    syncRevision: Number(row.sync_revision || 1),
    lastSyncedFrom: (row.last_synced_from as CrucibleProfileState['lastSyncedFrom']) || 'lesson',
  };
}

function bumpSync(userId: string, source: CrucibleProfileState['lastSyncedFrom'], xpDelta = 0) {
  db.prepare(`
    UPDATE users
    SET xp = xp + ?,
        sync_revision = sync_revision + 1,
        last_synced_from = ?
    WHERE id = ?
  `).run(xpDelta, source, userId);
}

export function recordItemPass(params: {
  userId: string;
  itemId: string;
  xpReward: number;
  scorePct?: number;
  source?: CrucibleProfileState['lastSyncedFrom'];
}): CrucibleProfileState {
  const { userId, itemId, xpReward, scorePct = 100, source = 'lesson' } = params;
  const existing = db
    .prepare('SELECT * FROM item_progress WHERE user_id = ? AND item_id = ?')
    .get(userId, itemId) as Record<string, unknown> | undefined;
  const now = Date.now();
  const wasCompleted = existing ? Boolean(existing.completed) : false;

  if (existing) {
    db.prepare(`
      UPDATE item_progress
      SET completed = 1,
          attempts = attempts + 1,
          last_practiced_at = ?,
          best_score_pct = MAX(best_score_pct, ?)
      WHERE user_id = ? AND item_id = ?
    `).run(now, scorePct, userId, itemId);
  } else {
    db.prepare(`
      INSERT INTO item_progress (user_id, item_id, completed, attempts, last_practiced_at, review_count, best_score_pct)
      VALUES (?, ?, 1, 1, ?, 0, ?)
    `).run(userId, itemId, now, scorePct);
  }

  bumpSync(userId, source, wasCompleted ? 0 : xpReward);
  return getUserProfile(userId);
}

export function recordItemFail(userId: string, itemId: string) {
  const existing = db
    .prepare('SELECT * FROM item_progress WHERE user_id = ? AND item_id = ?')
    .get(userId, itemId);
  if (existing) {
    db.prepare('UPDATE item_progress SET attempts = attempts + 1 WHERE user_id = ? AND item_id = ?').run(
      userId,
      itemId
    );
  } else {
    db.prepare(`
      INSERT INTO item_progress (user_id, item_id, completed, attempts, last_practiced_at, review_count, best_score_pct)
      VALUES (?, ?, 0, 1, ?, 0, 0)
    `).run(userId, itemId, Date.now());
  }
}

export function recordPracticeReview(userId: string, itemId: string): CrucibleProfileState {
  const existing = db
    .prepare('SELECT * FROM item_progress WHERE user_id = ? AND item_id = ?')
    .get(userId, itemId) as Record<string, unknown> | undefined;
  if (!existing || !Boolean(existing.completed)) {
    return getUserProfile(userId);
  }
  db.prepare(`
    UPDATE item_progress
    SET last_practiced_at = ?,
        review_count = review_count + 1
    WHERE user_id = ? AND item_id = ?
  `).run(Date.now(), userId, itemId);
  bumpSync(userId, 'practice', 10);
  return getUserProfile(userId);
}

export function saveWorkspaceFiles(
  userId: string,
  itemId: string,
  optionId: string,
  files: ProjectFile[]
) {
  db.prepare(`
    INSERT INTO workspace_files (user_id, item_id, option_id, files_json, updated_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(user_id, item_id, option_id) DO UPDATE SET files_json = excluded.files_json, updated_at = excluded.updated_at
  `).run(userId, itemId, optionId, JSON.stringify(files), Date.now());
}

export function loadWorkspaceFiles(
  userId: string,
  itemId: string,
  optionId: string
): ProjectFile[] | null {
  const row = db
    .prepare('SELECT files_json FROM workspace_files WHERE user_id = ? AND item_id = ? AND option_id = ?')
    .get(userId, itemId, optionId) as { files_json: string } | undefined;
  return row ? (JSON.parse(row.files_json) as ProjectFile[]) : null;
}

export function updateLearnerControls(
  userId: string,
  patch: {
    fullName?: string;
    selectedCapstoneOptionId?: string;
    timeDecayOffsetDays?: number;
    streakDays?: number;
    assessmentPaid?: boolean;
  }
): CrucibleProfileState {
  if (typeof patch.fullName === 'string' && patch.fullName.trim()) {
    db.prepare('UPDATE users SET full_name = ?, sync_revision = sync_revision + 1 WHERE id = ?').run(
      patch.fullName.trim(),
      userId
    );
    const certs = db
      .prepare('SELECT slug, payload_json FROM certificates WHERE user_id = ?')
      .all(userId) as Array<{ slug: string; payload_json: string }>;
    for (const c of certs) {
      const updatedCert: VerificationCertificate = {
        ...(JSON.parse(c.payload_json) as VerificationCertificate),
        recipientName: patch.fullName.trim(),
      };
      db.prepare('UPDATE certificates SET payload_json = ? WHERE slug = ?').run(
        JSON.stringify(updatedCert),
        c.slug
      );
    }
  }
  if (typeof patch.selectedCapstoneOptionId === 'string') {
    db.prepare('UPDATE users SET selected_capstone_option_id = ? WHERE id = ?').run(
      patch.selectedCapstoneOptionId,
      userId
    );
  }
  if (typeof patch.timeDecayOffsetDays === 'number') {
    db.prepare('UPDATE users SET time_decay_offset_days = ? WHERE id = ?').run(
      patch.timeDecayOffsetDays,
      userId
    );
  }
  if (typeof patch.streakDays === 'number') {
    db.prepare('UPDATE users SET streak_days = ? WHERE id = ?').run(patch.streakDays, userId);
  }
  if (typeof patch.assessmentPaid === 'boolean') {
    db.prepare('UPDATE users SET assessment_paid = ? WHERE id = ?').run(
      patch.assessmentPaid ? 1 : 0,
      userId
    );
  }
  return getUserProfile(userId);
}

export function recordAssessmentCheckout(
  userId: string,
  methodLabel = 'Card •••• 4242 (One-Time)'
): CrucibleProfileState {
  const receiptId = `rcp-${crypto.randomBytes(4).toString('hex')}`;
  const paidAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO payment_receipts (receipt_id, user_id, amount_usd, method_label, paid_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(receiptId, userId, ASSESSMENT_PRICE_USD, methodLabel, paidAt);

  db.prepare(`
    UPDATE users
    SET assessment_paid = 1,
        sync_revision = sync_revision + 1,
        last_synced_from = 'profile'
    WHERE id = ?
  `).run(userId);

  return getUserProfile(userId);
}

export function recordAssessmentPass(
  userId: string,
  params: {
    scorePct: number;
    hiddenPassed: number;
    hiddenTotal: number;
    completionSeconds: number;
  }
): CrucibleProfileState {
  const profile = getUserProfile(userId);
  if (!profile.assessmentUnlocked) {
    return profile;
  }
  const xpGain = profile.assessmentPassed ? 0 : 100;
  db.prepare(`
    UPDATE users
    SET assessment_paid = 1,
        assessment_passed = 1,
        assessment_score_pct = MAX(assessment_score_pct, ?),
        xp = xp + ?,
        sync_revision = sync_revision + 1,
        last_synced_from = 'assessment'
    WHERE id = ?
  `).run(params.scorePct, xpGain, userId);

  const updated = getUserProfile(userId);
  const slug = `crb-${updated.learner.handle}-pybasics-${Date.now().toString(36)}`;
  const issuedAt = new Date().toISOString();
  const signatureSha256 = crypto
    .createHash('sha256')
    .update(`crucible:${slug}:${updated.learner.fullName}:${issuedAt}:${params.scorePct}`)
    .digest('hex');

  const cert: VerificationCertificate = {
    slug,
    recipientName: updated.learner.fullName,
    recipientHandle: updated.learner.handle,
    courseTitle: COURSE_TITLE,
    scorePct: params.scorePct,
    issuedAt,
    xpTotal: updated.xp,
    signatureSha256,
    telemetry: {
      lessonsCompleted: ORDERED_LESSON_IDS.filter((id) => updated.progress[id]?.completed).length,
      projectsCompleted: PROJECT_IDS.filter((id) => updated.progress[id]?.completed).length,
      hiddenTestsPassed: params.hiddenPassed,
      hiddenTestsTotal: params.hiddenTotal,
      completionSeconds: Math.max(10, params.completionSeconds),
    },
  };

  db.prepare('INSERT OR REPLACE INTO certificates (slug, user_id, payload_json, created_at) VALUES (?, ?, ?, ?)').run(
    cert.slug,
    userId,
    JSON.stringify(cert),
    Date.now()
  );

  return getUserProfile(userId);
}

export function resetUserProgress(userId: string): CrucibleProfileState {
  db.prepare('DELETE FROM item_progress WHERE user_id = ?').run(userId);
  db.prepare('DELETE FROM workspace_files WHERE user_id = ?').run(userId);
  db.prepare('DELETE FROM certificates WHERE user_id = ?').run(userId);
  db.prepare('DELETE FROM payment_receipts WHERE user_id = ?').run(userId);
  db.prepare(`
    UPDATE users
    SET xp = 0,
        streak_days = 1,
        time_decay_offset_days = 0,
        assessment_paid = 0,
        assessment_passed = 0,
        assessment_score_pct = 0,
        sync_revision = sync_revision + 1,
        last_synced_from = 'profile'
    WHERE id = ?
  `).run(userId);
  return getUserProfile(userId);
}

export function getCertificateBySlug(slug: string): VerificationCertificate | null {
  const row = db
    .prepare('SELECT payload_json FROM certificates WHERE slug = ? LIMIT 1')
    .get(slug.trim()) as { payload_json: string } | undefined;
  return row ? (JSON.parse(row.payload_json) as VerificationCertificate) : null;
}

function makeUniqueHandle(baseInput: string): string {
  const cleaned =
    baseInput
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 18) || 'learner';
  let candidate = cleaned.length >= 2 ? cleaned : `${cleaned}-py`;
  let counter = 1;
  while (db.prepare('SELECT id FROM users WHERE LOWER(handle) = ?').get(candidate)) {
    counter++;
    candidate = `${cleaned.slice(0, 14)}-${counter}`;
  }
  return candidate;
}

export function createOAuthState(params: {
  provider: OAuthProviderId;
  codeVerifier: string;
  linkUserId?: string | null;
}): string {
  const state = crypto.randomBytes(24).toString('hex');
  db.prepare(
    'INSERT INTO oauth_states (state, provider, code_verifier, link_user_id, expires_at) VALUES (?, ?, ?, ?, ?)'
  ).run(state, params.provider, params.codeVerifier, params.linkUserId || null, Date.now() + 10 * 60 * 1000);
  return state;
}

export function consumeOAuthState(
  state: string,
  provider: OAuthProviderId
): { codeVerifier: string; linkUserId: string | null } | null {
  const row = db
    .prepare('SELECT code_verifier, link_user_id, expires_at FROM oauth_states WHERE state = ? AND provider = ?')
    .get(state, provider) as
    | { code_verifier: string; link_user_id: string | null; expires_at: number }
    | undefined;
  db.prepare('DELETE FROM oauth_states WHERE state = ?').run(state);
  if (!row || row.expires_at < Date.now()) {
    return null;
  }
  return { codeVerifier: row.code_verifier, linkUserId: row.link_user_id };
}

export function signInOrLinkOAuth(params: {
  provider: OAuthProviderId;
  providerUserId: string;
  email: string;
  displayName: string;
  preferredHandle?: string;
  linkToUserId?: string | null;
}): { token: string; profile: CrucibleProfileState } | { error: string } {
  const email = params.email.trim().toLowerCase();
  const displayName = (params.displayName || email.split('@')[0] || 'Crucible Learner').trim();
  const nowIso = new Date().toISOString();

  const existingOAuth = db
    .prepare('SELECT user_id FROM oauth_accounts WHERE provider = ? AND provider_user_id = ?')
    .get(params.provider, params.providerUserId) as { user_id: string } | undefined;

  if (params.linkToUserId) {
    if (existingOAuth && existingOAuth.user_id !== params.linkToUserId) {
      return { error: `That ${params.provider} account is already linked to another Crucible learner.` };
    }
    db.prepare(`
      INSERT INTO oauth_accounts (provider, provider_user_id, user_id, email, display_name, linked_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(provider, provider_user_id) DO UPDATE SET email = excluded.email, display_name = excluded.display_name
    `).run(params.provider, params.providerUserId, params.linkToUserId, email, displayName, nowIso);
    const token = createSessionForUser(params.linkToUserId);
    return { token, profile: getUserProfile(params.linkToUserId) };
  }

  let targetUserId = existingOAuth?.user_id;

  if (!targetUserId && email) {
    const emailMatch = db
      .prepare('SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1')
      .get(email) as { id: string } | undefined;
    targetUserId = emailMatch?.id;
  }

  if (!targetUserId) {
    targetUserId = `learner-${crypto.randomUUID()}`;
    const handle = makeUniqueHandle(params.preferredHandle || displayName);
    db.prepare(`
      INSERT INTO users (
        id, full_name, handle, email, cohort_label, password_hash, is_demo, created_at,
        xp, streak_days, time_decay_offset_days, selected_capstone_option_id,
        assessment_paid, assessment_passed, assessment_score_pct, sync_revision, last_synced_from
      ) VALUES (?, ?, ?, ?, ?, '', 0, ?, 0, 1, 0, 'cap-habit', 0, 0, 0, 1, 'profile')
    `).run(targetUserId, displayName, handle, email, 'Python Basics · Self-Paced', Date.now());
  }

  db.prepare(`
    INSERT INTO oauth_accounts (provider, provider_user_id, user_id, email, display_name, linked_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(provider, provider_user_id) DO UPDATE SET email = excluded.email, display_name = excluded.display_name
  `).run(params.provider, params.providerUserId, targetUserId, email, displayName, nowIso);

  const token = createSessionForUser(targetUserId);
  return { token, profile: getUserProfile(targetUserId) };
}

export function unlinkOAuthAccount(
  userId: string,
  provider: OAuthProviderId
): { profile: CrucibleProfileState } | { error: string } {
  const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId) as
    | { password_hash: string }
    | undefined;
  const linked = db
    .prepare('SELECT provider FROM oauth_accounts WHERE user_id = ?')
    .all(userId) as Array<{ provider: OAuthProviderId }>;
  const hasPassword = Boolean(user?.password_hash);
  const remainingOthers = linked.filter((l) => l.provider !== provider).length;
  if (!hasPassword && remainingOthers === 0) {
    return {
      error: 'Set a password first (or link another provider) before removing your only sign-in method.',
    };
  }
  db.prepare('DELETE FROM oauth_accounts WHERE user_id = ? AND provider = ?').run(userId, provider);
  return { profile: getUserProfile(userId) };
}

export function createPasswordResetRequest(identifier: string): {
  resetToken: string | null;
  emailHint: string;
} {
  const cleanId = identifier.trim().toLowerCase().replace(/^@+/, '');
  const userRow = db
    .prepare('SELECT id, email FROM users WHERE LOWER(email) = ? OR LOWER(handle) = ? LIMIT 1')
    .get(cleanId, cleanId) as { id: string; email: string } | undefined;

  if (!userRow) {
    return { resetToken: null, emailHint: cleanId };
  }
  const resetToken = crypto.randomBytes(20).toString('hex');
  db.prepare('DELETE FROM password_resets WHERE user_id = ?').run(userRow.id);
  db.prepare('INSERT INTO password_resets (token, user_id, expires_at) VALUES (?, ?, ?)').run(
    resetToken,
    userRow.id,
    Date.now() + 30 * 60 * 1000
  );
  return { resetToken, emailHint: userRow.email };
}

export function completePasswordReset(
  token: string,
  newPassword: string
): { profile: CrucibleProfileState; sessionToken: string } | { error: string } {
  if (newPassword.length < 6) {
    return { error: 'Password must be at least 6 characters.' };
  }
  const row = db
    .prepare('SELECT user_id, expires_at FROM password_resets WHERE token = ?')
    .get(token.trim()) as { user_id: string; expires_at: number } | undefined;
  if (!row || row.expires_at < Date.now()) {
    return { error: 'This password reset link is invalid or expired. Request a fresh one.' };
  }
  db.prepare('DELETE FROM password_resets WHERE token = ?').run(token.trim());
  db.prepare('UPDATE users SET password_hash = ?, sync_revision = sync_revision + 1 WHERE id = ?').run(
    hashPassword(newPassword),
    row.user_id
  );
  const sessionToken = createSessionForUser(row.user_id);
  return { profile: getUserProfile(row.user_id), sessionToken };
}

export function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): { profile: CrucibleProfileState } | { error: string } {
  if (newPassword.length < 6) {
    return { error: 'New password must be at least 6 characters.' };
  }
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId) as
    | { password_hash: string }
    | undefined;
  if (!row) {
    return { error: 'Account not found.' };
  }
  if (row.password_hash && !verifyPassword(currentPassword, row.password_hash)) {
    return { error: 'Current password did not match.' };
  }
  db.prepare('UPDATE users SET password_hash = ?, sync_revision = sync_revision + 1 WHERE id = ?').run(
    hashPassword(newPassword),
    userId
  );
  return { profile: getUserProfile(userId) };
}
