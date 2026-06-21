export type TaskStatus = 'new' | 'in_progress' | 'done';

export type ReminderFrequency = 'hourly' | 'daily' | null;

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  reminderFrequency: ReminderFrequency;
  reminderNote: string;
  sortOrder: number;
  pinned: boolean;
}

export const STATUS_ORDER: Record<TaskStatus, number> = {
  new: 0,
  in_progress: 1,
  done: 2,
};

export const STATUS_LABEL: Record<TaskStatus, string> = {
  new: 'new',
  in_progress: 'in progress',
  done: 'Done',
};

export const STATUS_BG: Record<TaskStatus, string> = {
  new: '#ffffff',
  in_progress: '#fff9c4',
  done: '#c8e6c9',
};
