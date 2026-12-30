import type { RunExecutionResult } from '../types/curriculum.ts';

/**
 * Validates and normalizes a workspace-relative path for Python execution.
 * Rejects path traversal segments, drive prefixes, and null bytes.
 */
export function resolveSafePythonRelPath(rawPath: string): string {
  if (typeof rawPath !== 'string' || rawPath.includes('\0')) {
    throw new Error('Invalid file path');
  }
  const normalized = rawPath.replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '').trim();
  if (!normalized || /^[a-zA-Z]:/.test(normalized) || normalized.endsWith('/')) {
    throw new Error(`Unsafe file path: ${rawPath}`);
  }
  const segments = normalized.split('/');
  if (segments.some((seg) => !seg || seg === '.' || seg === '..')) {
    throw new Error(`Path traversal not permitted: ${rawPath}`);
  }
  return segments.join('/');
}

export function translatePythonErrorToFriendlyFeedback(
  rawMessage: string,
  commonMistakes?: Array<{ pattern: string; tip: string }>
): string {
  if (commonMistakes) {
    for (const m of commonMistakes) {
      if (rawMessage.toLowerCase().includes(m.pattern.toLowerCase())) {
        return m.tip;
      }
    }
  }
  if (/SyntaxError/i.test(rawMessage)) {
    return 'Check quotes, parentheses ( ), or the colon : at the end of an if / for / def line.';
  }
  if (/IndentationError/i.test(rawMessage)) {
    return 'Line spacing looks uneven — Python expects 4 spaces of indentation inside if, for, or def blocks.';
  }
  if (/NameError: name '([^']+)' is not defined/i.test(rawMessage)) {
    const match = rawMessage.match(/NameError: name '([^']+)' is not defined/i);
    return `Python does not recognize "${match?.[1] || 'that name'}". Check spelling or add quotes if you meant text.`;
  }
  if (/TypeError/i.test(rawMessage)) {
    return 'A text string and a number were mixed together — convert numbers using int(...) or str(...) first.';
  }
  if (/ValueError/i.test(rawMessage)) {
    return 'The value format did not match (for example converting letters with int()). Check the input text.';
  }
  if (/IndexError/i.test(rawMessage)) {
    return 'That list position does not exist — remember Python starts counting at index 0.';
  }
  if (/KeyError/i.test(rawMessage)) {
    return 'That key is missing from the dictionary — try .get(key, default) or check exact spelling.';
  }
  if (/ZeroDivisionError/i.test(rawMessage)) {
    return 'Division by zero happened — check that your list or divisor is not 0 before dividing.';
  }
  if (/AssertionError/i.test(rawMessage)) {
    const expectedLine = rawMessage
      .split(/\r?\n/)
      .find((ln) => ln.includes('AssertionError:'));
    if (expectedLine) {
      return `Almost there! Expected a slightly different result (${expectedLine.replace(/^.*AssertionError:\s*/, '')}).`;
    }
    return 'Almost there! Compare your printed output or return value with the example step by step.';
  }
  return 'Not quite yet — check your output below and compare line by line with the example.';
}

export function buildPythonHarness(userModuleNames: string[] = []): string {
  const clearListLiteral = JSON.stringify(userModuleNames);
  return `
import builtins
import importlib
import importlib.util
import io
import json
import os
import sys
import time
import traceback
import unittest
from contextlib import redirect_stdout, redirect_stderr

if os.getcwd() not in sys.path:
    sys.path.insert(0, os.getcwd())
sys.stdin = io.StringIO("")

_clear_targets = set(${clearListLiteral})
for _mod_name in list(sys.modules):
    if _mod_name.startswith("_crucible_test_") or _mod_name in _clear_targets:
        del sys.modules[_mod_name]
importlib.invalidate_caches()

def load_module(name, filepath):
    spec = importlib.util.spec_from_file_location(name, filepath)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

def capture_direct_output():
    if not os.path.exists("main.py"):
        return ""
    out_buf = io.StringIO()
    err_buf = io.StringIO()
    orig_input = builtins.input
    builtins.input = lambda _prompt="": "20"
    try:
        with redirect_stdout(out_buf), redirect_stderr(err_buf):
            import runpy
            runpy.run_path("main.py")
    except Exception:
        pass
    finally:
        builtins.input = orig_input
    return out_buf.getvalue().strip()

def run_suite(filepath, hidden=False):
    results = []
    if not os.path.exists(filepath):
        return results
    try:
        mod = load_module("_crucible_test_" + ("hidden" if hidden else "visible"), filepath)
    except Exception:
        results.append({
            "name": "Code syntax & structure check",
            "passed": False,
            "hidden": hidden,
            "message": traceback.format_exc(limit=3),
        })
        return results

    loader = unittest.TestLoader()
    suite = loader.loadTestsFromModule(mod)

    def iter_tests(s):
        for item in s:
            if isinstance(item, unittest.TestSuite):
                yield from iter_tests(item)
            else:
                yield item

    for test_case in iter_tests(suite):
        t0 = time.perf_counter()
        out_buf = io.StringIO()
        err_buf = io.StringIO()
        test_res = unittest.TestResult()
        with redirect_stdout(out_buf), redirect_stderr(err_buf):
            test_case.run(test_res)
        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
        test_name = test_case.shortDescription() or test_case._testMethodName
        if test_res.wasSuccessful():
            results.append({
                "name": test_name,
                "passed": True,
                "hidden": hidden,
                "durationMs": elapsed_ms,
                "printed": out_buf.getvalue().strip(),
            })
        else:
            raw_msg = ""
            if test_res.failures:
                raw_msg = test_res.failures[0][1]
            elif test_res.errors:
                raw_msg = test_res.errors[0][1]
            results.append({
                "name": test_name,
                "passed": False,
                "hidden": hidden,
                "message": raw_msg.strip(),
                "durationMs": elapsed_ms,
                "printed": out_buf.getvalue().strip(),
            })
    return results

t_start = time.perf_counter()
vis = run_suite("__crucible_visible_tests.py", hidden=False)
hid = run_suite("__crucible_hidden_tests.py", hidden=True)
all_tests = vis + hid
direct_out = ""
for t in vis:
    if t.get("printed"):
        direct_out = t["printed"]
        break
if not direct_out:
    direct_out = capture_direct_output()
total_ms = round((time.perf_counter() - t_start) * 1000, 2)
payload = {
    "tests": all_tests,
    "durationMs": total_ms,
    "directOutput": direct_out,
}
print("__CRUCIBLE_JSON_START__" + json.dumps(payload) + "__CRUCIBLE_JSON_END__")
`;
}

export function parseHarnessStdout(params: {
  stdout: string;
  stderr: string;
  elapsedMs: number;
  commonMistakes?: Array<{ pattern: string; tip: string }>;
}): RunExecutionResult {
  const { stdout, stderr, elapsedMs, commonMistakes } = params;
  const match = stdout.match(/__CRUCIBLE_JSON_START__([\s\S]*?)__CRUCIBLE_JSON_END__/);

  if (!match) {
    const cleanErr = (stderr || 'Python could not run this snippet yet.').trim();
    const hint = translatePythonErrorToFriendlyFeedback(cleanErr, commonMistakes);
    return {
      ok: false,
      passedCount: 0,
      totalCount: 1,
      visiblePassed: 0,
      visibleTotal: 1,
      hiddenPassed: 0,
      hiddenTotal: 0,
      durationMs: elapsedMs,
      stdout: stdout.trim(),
      stderr: cleanErr,
      friendlyFeedback: hint,
      tests: [{ name: 'Python run', passed: false, friendlyHint: hint }],
    };
  }

  const parsed = JSON.parse(match[1]) as {
    tests: Array<{ name: string; passed: boolean; hidden?: boolean; message?: string; durationMs?: number }>;
    durationMs: number;
    directOutput: string;
  };

  const vis = parsed.tests.filter((t) => !t.hidden);
  const hid = parsed.tests.filter((t) => t.hidden);
  const passedCount = parsed.tests.filter((t) => t.passed).length;
  const totalCount = parsed.tests.length;
  const ok = totalCount > 0 && passedCount === totalCount;

  const mappedTests = parsed.tests.map((tc) => ({
    name: tc.name,
    passed: tc.passed,
    hidden: tc.hidden,
    message: tc.message,
    friendlyHint: tc.passed ? undefined : translatePythonErrorToFriendlyFeedback(tc.message || '', commonMistakes),
    durationMs: tc.durationMs,
  }));

  const firstFail = mappedTests.find((t) => !t.passed);
  const friendlyFeedback = ok
    ? 'Nice work! All checks passed.'
    : firstFail?.friendlyHint || 'Try adjusting your code and click Run again.';

  return {
    ok,
    passedCount,
    totalCount,
    visiblePassed: vis.filter((t) => t.passed).length,
    visibleTotal: vis.length,
    hiddenPassed: hid.filter((t) => t.passed).length,
    hiddenTotal: hid.length,
    durationMs: parsed.durationMs,
    stdout: parsed.directOutput || '',
    stderr: stderr.trim(),
    friendlyFeedback,
    tests: mappedTests,
  };
}
