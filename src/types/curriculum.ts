export type NavSection = 'home' | 'lessons' | 'roadmap' | 'practice' | 'certificates';
export type AppRoute =
  | 'landing'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'academy'
  | 'verify'
  | 'privacy'
  | 'terms'
  | 'not-found';
export type OAuthProviderId = 'google' | 'github' | 'apple';

export interface OAuthProviderStatus {
  id: OAuthProviderId;
  name: string;
  configured: boolean;
  callbackUrl: string;
  requiredEnvVars: string[];
}

export interface LinkedOAuthAccount {
  provider: OAuthProviderId;
  email: string;
  displayName: string;
  linkedAt: string;
}

export type LessonMode = 'beginner' | 'studio';
export type BeginnerStep = 'analogy' | 'example' | 'predict' | 'build' | 'write' | 'win';
export type StudioStep = 'learn' | 'example' | 'build' | 'check' | 'reflect' | 'debug';

export type ProgressStatus = 'completed' | 'current' | 'locked';

export interface ProjectFile {
  path: string;
  language: 'python';
  content: string;
  readOnly?: boolean;
  role?: 'source' | 'test';
}

export type AnalogyVisualKind =
  | 'console'
  | 'box'
  | 'math'
  | 'decision'
  | 'list'
  | 'loop'
  | 'dict'
  | 'function'
  | 'shield';

export interface InteractiveBuildExercise {
  kind: 'fill' | 'tap' | 'reorder';
  prompt: string;
  /** For fill: line template with '___' blanks; For tap: prefix prompt; For reorder: instruction */
  codeTemplate?: string;
  /** Tokens shown for fill or tap */
  tokenPool?: string[];
  /** Correct ordered tokens for fill blanks or tap sequence */
  expectedTokens?: string[];
  /** Lines to reorder cleanly (stored in correct target order; UI deterministically shuffles) */
  correctLines?: string[];
  explanation: string;
}

export interface FriendlyWriteSpec {
  prompt: string;
  syntaxReminder: string;
  starterCode: string;
  hint: string;
  referenceCode: string;
  visibleTests: string;
  hiddenTests: string;
  successFeedback: string;
  commonMistakes?: Array<{ pattern: string; tip: string }>;
}

export interface BeginnerLessonContent {
  analogyHeadline: string;
  analogyBody: string;
  analogyVisual: AnalogyVisualKind;
  tinyExampleCode: string;
  tinyExampleAnnotations?: string[];
  tinyExampleCaption: string;
  predictPrompt: string;
  predictCode: string;
  predictOptions: string[];
  predictCorrectIndex: number;
  predictExplanation: string;
  predictWrongFeedback?: Record<number, string>;
  buildExercise: InteractiveBuildExercise;
  writeStep: FriendlyWriteSpec;
  jargonIntroduced?: string[];
  winMessage: string;
}

export interface StudioExerciseSpec {
  learnSummary: string;
  exampleCode: string;
  exampleCaption: string;
  objective: string;
  instructions: string[];
  syntaxReminder: string;
  hints: string[];
  reflectPrompt: string;
  debugEnabled?: boolean;
  brokenStarterNote?: string;
  files: ProjectFile[];
  visibleTestFilePath: string;
  visibleTests: string;
  hiddenTests: string;
  referencePatch: Record<string, string>;
}

export interface CapstoneOptionSpec {
  id: string;
  title: string;
  tagline: string;
  studio: StudioExerciseSpec;
}

export interface LearningItem {
  id: string;
  kind: 'lesson' | 'project';
  unitNumber: number; // 1..8 for lessons; 9 for projects
  unitTitle: string;
  itemNumber: number; // 1..6 within unit, or 1..3 for projects
  globalOrder: number; // 1..48 lessons, 49..51 projects
  title: string;
  subtitle: string;
  estimatedMinutes: number; // 3..5 for beginner lessons; 15..25 for major projects
  xpReward: number;
  mode: LessonMode;
  guidanceLevel?: 'guided' | 'semi-guided' | 'choice';
  contentStatus: 'complete' | 'placeholder';
  conceptTag: string;
  beginner?: BeginnerLessonContent;
  studio?: StudioExerciseSpec;
  capstoneOptions?: CapstoneOptionSpec[];
}

export interface UnitSpec {
  unitNumber: number;
  title: string;
  subtitle: string;
  lessonIds: string[];
}

export interface LearnerIdentity {
  id: string;
  fullName: string;
  handle: string;
  email?: string;
  cohortLabel: string;
  isDemo?: boolean;
  hasPassword?: boolean;
  linkedProviders?: LinkedOAuthAccount[];
}

export interface PaymentReceipt {
  receiptId: string;
  amountUsd: string;
  methodLabel: string;
  paidAt: string;
}

export interface ItemProgressRecord {
  itemId: string;
  completed: boolean;
  attempts: number;
  lastPracticedAt: number;
  rustLevel: number; // 0..100 computed dynamically from elapsed days + decay offset
  reviewCount: number;
  bestScorePct: number;
}

export interface VerificationCertificate {
  slug: string;
  recipientName: string;
  recipientHandle: string;
  courseTitle: string;
  scorePct: number;
  issuedAt: string;
  xpTotal: number;
  signatureSha256: string;
  telemetry: {
    lessonsCompleted: number;
    projectsCompleted: number;
    hiddenTestsPassed: number;
    hiddenTestsTotal: number;
    completionSeconds: number;
  };
}

export interface CrucibleProfileState {
  learner: LearnerIdentity;
  xp: number;
  streakDays: number;
  timeDecayOffsetDays: number;
  selectedCapstoneOptionId: string;
  assessmentUnlocked: boolean;
  assessmentPassed: boolean;
  assessmentPaid: boolean;
  assessmentScorePct: number;
  paymentReceipt?: PaymentReceipt | null;
  paymentReceipts?: PaymentReceipt[];
  progress: Record<string, ItemProgressRecord>;
  certificate: VerificationCertificate | null;
  syncRevision: number;
  lastSyncedFrom: 'lesson' | 'practice' | 'assessment' | 'profile';
}

export interface TestCaseResult {
  name: string;
  passed: boolean;
  hidden?: boolean;
  message?: string;
  friendlyHint?: string;
  durationMs?: number;
}

export interface RunExecutionResult {
  ok: boolean;
  passedCount: number;
  totalCount: number;
  visiblePassed: number;
  visibleTotal: number;
  hiddenPassed: number;
  hiddenTotal: number;
  durationMs: number;
  stdout: string;
  stderr: string;
  friendlyFeedback: string;
  tests: TestCaseResult[];
}
