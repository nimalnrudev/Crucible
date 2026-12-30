import type { ProjectFile, RunExecutionResult } from '../src/types/curriculum.ts';
import { runPythonLab } from './runners/pythonRunner.ts';

export async function dispatchExecution(params: {
  files: ProjectFile[];
  visibleTests: string;
  hiddenTests: string;
  skipHidden?: boolean;
  commonMistakes?: Array<{ pattern: string; tip: string }>;
}): Promise<RunExecutionResult> {
  return runPythonLab({
    files: params.files,
    visibleTests: params.visibleTests,
    hiddenTests: params.hiddenTests,
    skipHidden: params.skipHidden,
    commonMistakes: params.commonMistakes,
  });
}
