import {
  buildPythonHarness,
  parseHarnessStdout,
  resolveSafePythonRelPath,
} from '../utils/pythonFeedback.ts';
import type { ProjectFile, RunExecutionResult } from '../types/curriculum.ts';

interface PyodideFs {
  analyzePath: (p: string) => { exists: boolean };
  mkdirTree: (p: string) => void;
  readdir: (p: string) => string[];
  stat: (p: string) => { mode: number };
  isDir: (mode: number) => boolean;
  unlink: (p: string) => void;
  rmdir: (p: string) => void;
  writeFile: (p: string, data: string, opts?: { encoding: string }) => void;
  chdir?: (p: string) => void;
}

interface PyodideRuntime {
  FS: PyodideFs;
  setStdout: (opts: { batched: (line: string) => void }) => void;
  setStderr: (opts: { batched: (line: string) => void }) => void;
  runPythonAsync: (code: string) => Promise<unknown>;
}

interface WorkerRequest {
  id: string;
  files: ProjectFile[];
  visibleTests: string;
  hiddenTests: string;
  skipHidden?: boolean;
  commonMistakes?: Array<{ pattern: string; tip: string }>;
}

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/';
const PYODIDE_MJS_URL = `${PYODIDE_INDEX_URL}pyodide.mjs`;
const WORK_ROOT = '/crucible_work';

const workerScope = globalThis as unknown as {
  postMessage: (msg: unknown) => void;
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
};

let pyodidePromise: Promise<PyodideRuntime> | null = null;

async function ensurePyodide(): Promise<PyodideRuntime> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      const mod = (await import(/* @vite-ignore */ PYODIDE_MJS_URL)) as {
        loadPyodide: (opts: { indexURL: string }) => Promise<PyodideRuntime>;
      };
      return await mod.loadPyodide({ indexURL: PYODIDE_INDEX_URL });
    })();
  }
  return pyodidePromise;
}

function clearDirectory(fs: PyodideFs, dirPath: string) {
  if (!fs.analyzePath(dirPath).exists) return;
  for (const entry of fs.readdir(dirPath)) {
    if (entry === '.' || entry === '..') continue;
    const full = `${dirPath}/${entry}`;
    const info = fs.stat(full);
    if (fs.isDir(info.mode)) {
      clearDirectory(fs, full);
      fs.rmdir(full);
    } else {
      fs.unlink(full);
    }
  }
}

workerScope.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, files, visibleTests, hiddenTests, skipHidden = false, commonMistakes } = event.data;
  const startedAt = Date.now();

  try {
    const pyodide = await ensurePyodide();
    // Signal caller that runtime bootstrap succeeded so execution timeout clock starts now
    workerScope.postMessage({ id, type: 'running' });

    clearDirectory(pyodide.FS, WORK_ROOT);
    pyodide.FS.mkdirTree(WORK_ROOT);

    const userModuleNames: string[] = [];
    for (const file of files) {
      if (file.role === 'test') continue;
      const cleanRel = resolveSafePythonRelPath(file.path);
      const fullPath = `${WORK_ROOT}/${cleanRel}`;
      const dir = fullPath.slice(0, fullPath.lastIndexOf('/'));
      pyodide.FS.mkdirTree(dir);
      pyodide.FS.writeFile(fullPath, file.content, { encoding: 'utf8' });
      if (cleanRel.endsWith('.py')) {
        userModuleNames.push(cleanRel.replace(/\.py$/, '').replace(/\//g, '.'));
      }
    }

    pyodide.FS.writeFile(`${WORK_ROOT}/__crucible_visible_tests.py`, visibleTests, { encoding: 'utf8' });
    if (!skipHidden && hiddenTests.trim().length > 0) {
      pyodide.FS.writeFile(`${WORK_ROOT}/__crucible_hidden_tests.py`, hiddenTests, { encoding: 'utf8' });
    }

    const outLines: string[] = [];
    const errLines: string[] = [];
    pyodide.setStdout({ batched: (line) => outLines.push(line) });
    pyodide.setStderr({ batched: (line) => errLines.push(line) });

    const harnessCode =
      `import os\nos.chdir(${JSON.stringify(WORK_ROOT)})\n` +
      buildPythonHarness(userModuleNames);

    await pyodide.runPythonAsync(harnessCode);

    const result: RunExecutionResult = parseHarnessStdout({
      stdout: outLines.join('\n'),
      stderr: errLines.join('\n'),
      elapsedMs: Date.now() - startedAt,
      commonMistakes,
    });
    workerScope.postMessage({ id, type: 'result', result });
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const result: RunExecutionResult = parseHarnessStdout({
      stdout: '',
      stderr: rawMsg,
      elapsedMs: Date.now() - startedAt,
      commonMistakes,
    });
    workerScope.postMessage({ id, type: 'result', result });
  }
};
