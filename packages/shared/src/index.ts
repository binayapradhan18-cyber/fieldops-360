export const APP_NAME = 'FieldOps 360';

export const TASK_STATUSES = [
  'assigned',
  'in_progress',
  'submitted',
  'approved',
  'sent_back',
  'cancelled',
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
