import { LearningCardStatus } from '@/types';

export type Viewer = 'guest' | 'student' | 'admin';

export function getLearningStatuses(
  items: { id: number }[], // already sorted by order
  completedIds: Set<number>,
  viewer: Viewer,
) {
  const statuses = new Map<number, LearningCardStatus>();

  // admin: leave the map empty, so every card falls back to its default (unlocked) style
  if (viewer === 'admin') return statuses;

  let previousDone = true; // the first item is always reachable

  for (const item of items) {
    const isDone = completedIds.has(item.id);

    if (isDone) {
      statuses.set(item.id, 'completed');
    } else if (previousDone) {
      // a guest's first item stays default ("Explore"), since a guest has no progress to continue
      if (viewer === 'student') statuses.set(item.id, 'in-progress');
    } else {
      statuses.set(item.id, 'locked');
    }

    previousDone = isDone;
  }

  return statuses;
}
