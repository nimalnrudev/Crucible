import type { LearningItem } from '../../types/curriculum.ts';

export async function loadLearningItem(itemId: string): Promise<LearningItem | undefined> {
  const { ALL_ITEMS_MAP } = await import('./pythonCourse.ts');
  return ALL_ITEMS_MAP[itemId];
}
