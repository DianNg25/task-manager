import type { Task, TaskPriority } from '../types/index.ts';

export type DeadlineStatus = 'NONE' | 'TODAY' | 'OVERDUE' | 'UPCOMING' | 'COMPLETED';

export const priorityLabels: Record<TaskPriority, string> = {
  LOW: 'Thấp',
  NORMAL: 'Bình thường',
  HIGH: 'Cao',
};

export function getDeadlineStatus(task: Task, today: string): DeadlineStatus {
  if (!task.deadline) return 'NONE';
  if (task.status === 'DONE') return 'COMPLETED';
  if (task.deadline === today) return 'TODAY';
  return task.deadline < today ? 'OVERDUE' : 'UPCOMING';
}

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false;
  const { id, title, status, deadline, priority, createdAt } = value as Partial<Task>;

  return (
    typeof id === 'string' && id.trim().length > 0 &&
    typeof title === 'string' && title.trim().length > 0 &&
    (status === 'TODO' || status === 'IN_PROGRESS' || status === 'DONE') &&
    (deadline === undefined || deadline === '' || (typeof deadline === 'string' && isDate(deadline))) &&
    (priority === undefined || priority === 'LOW' || priority === 'NORMAL' || priority === 'HIGH') &&
    (createdAt === undefined || (typeof createdAt === 'number' && Number.isFinite(createdAt) && createdAt >= 0))
  );
}

export function parseBackup(contents: string): Task[] {
  const parsed: unknown = JSON.parse(contents);
  if (!Array.isArray(parsed) || !parsed.every(isTask)) {
    throw new Error('Danh sách công việc trong tệp không hợp lệ.');
  }
  if (new Set(parsed.map(task => task.id)).size !== parsed.length) {
    throw new Error('Tệp chứa công việc trùng mã.');
  }
  return parsed;
}
