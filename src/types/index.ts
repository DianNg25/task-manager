export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'NORMAL' | 'HIGH';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  deadline?: string;
  priority?: TaskPriority;
  createdAt?: number;
}
