import cors from 'cors';
import express from 'express';
import { dispatchExecution } from './executeDispatcher.ts';
import { generateSocraticHint } from './mentor/socraticEngine.ts';
import { ALL_ITEMS_MAP } from '../src/data/courses/pythonCourse.ts';
import type { ProjectFile, RunExecutionResult } from '../src/types/curriculum.ts';

/**
 * Dev-only optional local Python execution server.
 * Production builds (GitHub Pages / Vite static output) execute Python strictly
 * in-browser via Pyodide Web Worker and do not depend on this process.
 */
const app = express();
const PORT = Number(process.env.PORT || 4010);

app.use(
  cors({
    origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:4173',
      'http://127.0.0.1:4173',
    ],
  })
);
app.use(express.json({ limit: '2mb' }));

function resolveItemSpec(itemId: string, optionId?: string) {
  const item = ALL_ITEMS_MAP[itemId];
  if (!item) return null;

  if (item.kind === 'lesson' && item.beginner) {
    const w = item.beginner.writeStep;
    return {
      item,
      visibleTests: w.visibleTests,
      hiddenTests: w.hiddenTests,
      hints: [w.hint],
      commonMistakes: w.commonMistakes,
    };
  }

  let studio = item.studio;
  if (item.id === 'proj-3' && item.capstoneOptions && item.capstoneOptions.length > 0) {
    const chosen = item.capstoneOptions.find((o) => o.id === optionId) || item.capstoneOptions[0];
    studio = chosen.studio;
  }

  return {
    item,
    visibleTests: studio?.visibleTests || '',
    hiddenTests: studio?.hiddenTests || '',
    hints: studio?.hints || [],
    commonMistakes: undefined,
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mode: 'dev-python-runner', runtime: `node ${process.version}` });
});

app.post('/api/execute', async (req, res) => {
  try {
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
    const execution = await dispatchExecution({
      files,
      visibleTests: resolved.visibleTests,
      hiddenTests: resolved.hiddenTests,
      skipHidden,
      commonMistakes: resolved.commonMistakes,
    });
    res.json({ execution });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

app.post('/api/mentor/ask', (req, res) => {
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
  res.json({ reply });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Dev-only Python runner listening on http://127.0.0.1:${PORT}`);
});
