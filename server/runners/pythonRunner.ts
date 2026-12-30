import { execFile, execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import type { ProjectFile, RunExecutionResult } from '../../src/types/curriculum.ts';
import {
  buildPythonHarness,
  parseHarnessStdout,
  resolveSafePythonRelPath,
  translatePythonErrorToFriendlyFeedback,
} from '../../src/utils/pythonFeedback.ts';

const execFileAsync = promisify(execFile);

let cachedPythonPath: string | null = null;

function resolvePythonExecutable(): string {
  if (cachedPythonPath) return cachedPythonPath;
  if (process.platform === 'win32') {
    try {
      const out = execFileSync('where.exe', ['python'], { encoding: 'utf8', timeout: 2500 });
      const candidates = out
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.endsWith('python.exe') && !line.includes('Microsoft\\WindowsApps'));
      if (candidates.length > 0) {
        cachedPythonPath = candidates[0];
        return cachedPythonPath;
      }
    } catch {
      // fall through
    }
  }
  cachedPythonPath = 'python';
  return cachedPythonPath;
}

export { translatePythonErrorToFriendlyFeedback };

export async function runPythonLab(params: {
  files: ProjectFile[];
  visibleTests: string;
  hiddenTests: string;
  skipHidden?: boolean;
  commonMistakes?: Array<{ pattern: string; tip: string }>;
}): Promise<RunExecutionResult> {
  const { files, visibleTests, hiddenTests, skipHidden = false, commonMistakes } = params;
  const runsRoot = path.resolve(process.cwd(), '.anvil-data', 'runs');
  await fs.mkdir(runsRoot, { recursive: true });
  const workDir = await fs.mkdtemp(path.join(runsRoot, 'py-'));
  const t0 = Date.now();
  const pythonExe = resolvePythonExecutable();

  try {
    const resolvedWorkRoot = path.resolve(workDir);
    const userModules: string[] = [];
    for (const file of files) {
      if (file.role === 'test') continue;
      const safeRel = resolveSafePythonRelPath(file.path);
      const target = path.resolve(resolvedWorkRoot, safeRel);
      if (!target.startsWith(resolvedWorkRoot + path.sep)) {
        throw new Error(`Unsafe file path: ${file.path}`);
      }
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, file.content, 'utf8');
      if (safeRel.endsWith('.py')) {
        userModules.push(safeRel.replace(/\.py$/, '').replace(/\//g, '.'));
      }
    }

    await fs.writeFile(path.join(workDir, '__crucible_visible_tests.py'), visibleTests, 'utf8');
    if (!skipHidden && hiddenTests.trim().length > 0) {
      await fs.writeFile(path.join(workDir, '__crucible_hidden_tests.py'), hiddenTests, 'utf8');
    }
    await fs.writeFile(path.join(workDir, '__crucible_harness.py'), buildPythonHarness(userModules), 'utf8');

    const { stdout, stderr } = await execFileAsync(pythonExe, ['__crucible_harness.py'], {
      cwd: workDir,
      timeout: 6000,
      maxBuffer: 1024 * 1024,
    });

    return parseHarnessStdout({
      stdout,
      stderr,
      elapsedMs: Date.now() - t0,
      commonMistakes,
    });
  } catch (err: unknown) {
    const e = err as { message?: string; stderr?: string };
    const raw = (e.stderr || e.message || 'Could not execute Python snippet').trim();
    const friendly = translatePythonErrorToFriendlyFeedback(raw, commonMistakes);
    return {
      ok: false,
      passedCount: 0,
      totalCount: 1,
      visiblePassed: 0,
      visibleTotal: 1,
      hiddenPassed: 0,
      hiddenTotal: 0,
      durationMs: Date.now() - t0,
      stdout: '',
      stderr: raw,
      friendlyFeedback: friendly,
      tests: [{ name: 'Execution check', passed: false, friendlyHint: friendly }],
    };
  } finally {
    await fs.rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}
