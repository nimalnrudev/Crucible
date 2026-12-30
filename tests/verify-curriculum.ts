import { dispatchExecution } from '../server/executeDispatcher.ts';
import {
  ALL_ITEMS,
  CAPSTONE_OPTIONS,
  MONITORED_ASSESSMENT,
  PYTHON_LESSONS,
  PYTHON_PROJECTS,
} from '../src/data/courses/pythonCourse.ts';
import { ORDERED_LESSON_IDS, PROJECT_IDS, TOTAL_LESSONS, TOTAL_PROJECTS } from '../src/data/courses/courseStructure.ts';
import type { ProjectFile } from '../src/types/curriculum.ts';

function applyPatch(files: ProjectFile[], patch: Record<string, string>): ProjectFile[] {
  return files.map((f) => (patch[f.path] !== undefined ? { ...f, content: patch[f.path] } : f));
}

async function main() {
  const failures: string[] = [];
  let totalChecked = 0;

  if (PYTHON_LESSONS.length !== TOTAL_LESSONS) {
    failures.push(`Expected ${TOTAL_LESSONS} lessons, got ${PYTHON_LESSONS.length}`);
  }
  if (PYTHON_PROJECTS.length !== TOTAL_PROJECTS) {
    failures.push(`Expected ${TOTAL_PROJECTS} projects, got ${PYTHON_PROJECTS.length}`);
  }

  // Enforce curriculum ID ordering
  for (let i = 0; i < ORDERED_LESSON_IDS.length; i++) {
    if (PYTHON_LESSONS[i]?.id !== ORDERED_LESSON_IDS[i]) {
      failures.push(`Lesson order mismatch at ${i}: expected ${ORDERED_LESSON_IDS[i]}, got ${PYTHON_LESSONS[i]?.id}`);
    }
  }
  for (let i = 0; i < PROJECT_IDS.length; i++) {
    if (PYTHON_PROJECTS[i]?.id !== PROJECT_IDS[i]) {
      failures.push(`Project order mismatch at ${i}: expected ${PROJECT_IDS[i]}, got ${PYTHON_PROJECTS[i]?.id}`);
    }
  }

  console.log(
    `Verifying ${PYTHON_LESSONS.length} Python Basics lessons, ${PYTHON_PROJECTS.length} major projects (+${CAPSTONE_OPTIONS.length} capstone options), and Monitored Assessment...`
  );

  // Check Beginner + Studio lessons
  const batchSize = 6;
  for (let i = 0; i < ALL_ITEMS.length; i += batchSize) {
    const batch = ALL_ITEMS.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (item) => {
        if (item.mode === 'beginner' && item.beginner) {
          totalChecked++;
          const res = await dispatchExecution({
            files: [
              {
                path: 'main.py',
                language: 'python',
                role: 'source',
                content: item.beginner.writeStep.referenceCode,
              },
            ],
            visibleTests: item.beginner.writeStep.visibleTests,
            hiddenTests: item.beginner.writeStep.hiddenTests,
            commonMistakes: item.beginner.writeStep.commonMistakes,
          });
          if (!res.ok) {
            failures.push(
              `[${item.id}] Reference code FAILED: ${res.friendlyFeedback} | ${res.stderr}`
            );
          }
          process.stdout.write('.');
          return;
        }

        const specs = item.capstoneOptions
          ? item.capstoneOptions.map((o) => ({ label: `${item.id}:${o.id}`, studio: o.studio }))
          : item.studio
          ? [{ label: item.id, studio: item.studio }]
          : [];

        for (const { label, studio } of specs) {
          totalChecked++;
          if (studio.debugEnabled) {
            const brokenRes = await dispatchExecution({
              files: studio.files,
              visibleTests: studio.visibleTests,
              hiddenTests: studio.hiddenTests,
            });
            if (brokenRes.ok) {
              failures.push(`[${label}] Debug starter unexpectedly PASSED without fixing!`);
            }
          }

          const patched = applyPatch(studio.files, studio.referencePatch);
          const passRes = await dispatchExecution({
            files: patched,
            visibleTests: studio.visibleTests,
            hiddenTests: studio.hiddenTests,
          });
          if (!passRes.ok) {
            failures.push(
              `[${label}] Reference solution FAILED: ${passRes.friendlyFeedback} | ${passRes.stderr}`
            );
          }
        }
        process.stdout.write('.');
      })
    );
  }

  // Verify Monitored Assessment (broken starter fails, reference solution passes)
  totalChecked++;
  const brokenAssess = await dispatchExecution({
    files: MONITORED_ASSESSMENT.files,
    visibleTests: MONITORED_ASSESSMENT.visibleTests,
    hiddenTests: MONITORED_ASSESSMENT.hiddenTests,
  });
  if (brokenAssess.ok) {
    failures.push('[MONITORED_ASSESSMENT] Starter unexpectedly passed!');
  }

  const fixedAssess = await dispatchExecution({
    files: applyPatch(MONITORED_ASSESSMENT.files, MONITORED_ASSESSMENT.referencePatch),
    visibleTests: MONITORED_ASSESSMENT.visibleTests,
    hiddenTests: MONITORED_ASSESSMENT.hiddenTests,
  });
  if (!fixedAssess.ok) {
    failures.push(
      `[MONITORED_ASSESSMENT] Reference solution FAILED: ${fixedAssess.friendlyFeedback} | ${fixedAssess.stderr}`
    );
  }

  console.log('');
  console.log(`Checked ${totalChecked} runnable Python exercises across all 8 units, 3 projects & monitored assessment.`);

  if (failures.length > 0) {
    console.error(`\nFAILURES (${failures.length}):`);
    for (const f of failures) console.error(' -', f);
    process.exit(1);
  }
  console.log('ALL 48 LESSONS, 3 PROJECTS (+4 CAPSTONE TRACKS), AND MONITORED ASSESSMENT PASSED 100%!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
