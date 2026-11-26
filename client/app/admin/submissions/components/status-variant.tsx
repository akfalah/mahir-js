import { SubmissionStatus } from '@/types';

export const statusVariant: Record<
  SubmissionStatus,
  'secondary' | 'success' | 'destructive'
> = {
  PENDING: 'secondary',
  RUNNING: 'secondary',
  PASSED: 'success',
  FAILED: 'destructive',
  ERROR: 'destructive',
};
