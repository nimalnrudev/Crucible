import type { ProjectFile, RunExecutionResult } from '../types/curriculum.ts';
import { translatePythonErrorToFriendlyFeedback } from '../utils/pythonFeedback.ts';

const INIT_TIMEOUT_MS = 35_000;
const EXEC_TIMEOUT_MS = 6_000;

let activeWorker: Worker | null = null;

function getOrCreateWorker(): Worker {
  if (!activeWorker) {
    activeWorker = new Worker(new URL('../workers/pyodideWorker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return activeWorker;
}

function resetWorker() {
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }
}

export function runPythonInBrowserWorker(params: {
  files: ProjectFile[];
  visibleTests: string;
  hiddenTests: string;
  skipHidden?: boolean;
  commonMistakes?: Array<{ pattern: string; tip: string }>;
}): Promise<RunExecutionResult> {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const requestId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const worker = getOrCreateWorker();

    let settled = false;
    let initTimer: ReturnType<typeof setTimeout> | null = null;
    let execTimer: ReturnType<typeof setTimeout> | null = null;

    function clearTimers() {
      if (initTimer) clearTimeout(initTimer);
      if (execTimer) clearTimeout(execTimer);
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
    }

    function failAndKill(feedback: string, errText: string) {
      if (settled) return;
      settled = true;
      clearTimers();
      resetWorker();
      resolve({
        ok: false,
        passedCount: 0,
        totalCount: 1,
        visiblePassed: 0,
        visibleTotal: 1,
        hiddenPassed: 0,
        hiddenTotal: 0,
        durationMs: Date.now() - t0,
        stdout: '',
        stderr: errText,
        friendlyFeedback: feedback,
        tests: [{ name: 'Execution check', passed: false, friendlyHint: feedback }],
      });
    }

    function startExecTimer() {
      if (initTimer) {
        clearTimeout(initTimer);
        initTimer = null;
      }
      if (execTimer) clearTimeout(execTimer);
      execTimer = setTimeout(() => {
        failAndKill(
          'Your code ran for over 6 seconds without finishing (likely an infinite loop). Check your while loop condition and make sure it can stop.',
          'Execution timed out after 6000ms.'
        );
      }, EXEC_TIMEOUT_MS);
    }

    initTimer = setTimeout(() => {
      failAndKill(
        'In-browser Python took too long to initialize. Check your internet connection and click Run again.',
        'Pyodide bootstrap timed out.'
      );
    }, INIT_TIMEOUT_MS);

    function onMessage(ev: MessageEvent) {
      const msg = ev.data as
        | { id: string; type: 'running' }
        | { id: string; type: 'result'; result: RunExecutionResult };
      if (!msg || msg.id !== requestId) return;

      if (msg.type === 'running') {
        startExecTimer();
        return;
      }

      if (msg.type === 'result' && !settled) {
        settled = true;
        clearTimers();
        resolve(msg.result);
      }
    }

    function onError(ev: ErrorEvent) {
      const msg = ev.message || 'Python Web Worker crashed.';
      failAndKill(
        translatePythonErrorToFriendlyFeedback(msg, params.commonMistakes),
        msg
      );
    }

    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    worker.postMessage({ id: requestId, ...params });
  });
}
