import type { LearningItem } from '../../types/curriculum.ts';
import {
  ALL_ITEMS,
  ALL_ITEMS_MAP,
  CAPSTONE_OPTIONS,
  MONITORED_ASSESSMENT,
  PYTHON_LESSONS,
  PYTHON_PROJECTS,
} from './pythonCourse.ts';
import {
  ASSESSMENT_FEE_DISPLAY,
  ASSESSMENT_PRICE_USD,
  COURSE_TITLE,
  CRUCIBLE_BRAND_NAME,
  CRUCIBLE_MOTTO,
  FREE_LEARNING_PROMISE,
  ORDERED_ALL_IDS,
  ORDERED_LESSON_IDS,
  PROJECT_IDS,
  PYTHON_UNITS,
  TOTAL_CURRICULUM_STEPS,
  TOTAL_LESSONS,
  TOTAL_PROJECTS,
} from './courseStructure.ts';

export type ItemIndexEntry = Pick<
  LearningItem,
  | 'id'
  | 'kind'
  | 'unitNumber'
  | 'unitTitle'
  | 'itemNumber'
  | 'globalOrder'
  | 'title'
  | 'subtitle'
  | 'estimatedMinutes'
  | 'xpReward'
  | 'mode'
  | 'guidanceLevel'
  | 'contentStatus'
  | 'conceptTag'
>;

export const ITEM_INDEX: ItemIndexEntry[] = ALL_ITEMS.map((item) => ({
  id: item.id,
  kind: item.kind,
  unitNumber: item.unitNumber,
  unitTitle: item.unitTitle,
  itemNumber: item.itemNumber,
  globalOrder: item.globalOrder,
  title: item.title,
  subtitle: item.subtitle,
  estimatedMinutes: item.estimatedMinutes,
  xpReward: item.xpReward,
  mode: item.mode,
  guidanceLevel: item.guidanceLevel,
  contentStatus: item.contentStatus,
  conceptTag: item.conceptTag,
}));

export const ITEM_INDEX_MAP: Record<string, ItemIndexEntry> = Object.fromEntries(
  ITEM_INDEX.map((entry) => [entry.id, entry])
);

export {
  ALL_ITEMS,
  ALL_ITEMS_MAP,
  CAPSTONE_OPTIONS,
  MONITORED_ASSESSMENT,
  PYTHON_LESSONS,
  PYTHON_PROJECTS,
  ASSESSMENT_FEE_DISPLAY,
  ASSESSMENT_PRICE_USD,
  COURSE_TITLE,
  CRUCIBLE_BRAND_NAME,
  CRUCIBLE_MOTTO,
  FREE_LEARNING_PROMISE,
  ORDERED_ALL_IDS,
  ORDERED_LESSON_IDS,
  PROJECT_IDS,
  PYTHON_UNITS,
  TOTAL_CURRICULUM_STEPS,
  TOTAL_LESSONS,
  TOTAL_PROJECTS,
};
