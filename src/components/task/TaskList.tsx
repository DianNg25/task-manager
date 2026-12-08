import type { Task, TaskStatus } from '../../types';
import TaskItem from './TaskItem';
import { ClipboardList } from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  hasTasks: boolean;
  today: string;
  onEdit: (id: string, fields: Pick<Task, 'title' | 'deadline' | 'priority'>) => void;
  onUpdateStatus: (id: string, newStatus: TaskStatus) => void;
  onDelete: (id: string) => void;
}

export default function TaskList({ tasks, hasTasks, today, onEdit, onUpdateStatus, onDelete }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-400">
        <ClipboardList className="w-16 h-16 mb-4 opacity-50" />
        <p className="text-lg font-medium">
          {hasTasks ? 'Không tìm thấy công việc phù hợp.' : 'Chưa có công việc nào!'}
        </p>
        {!hasTasks && <p className="text-sm">Hãy thêm một công việc mới bằng biểu mẫu.</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 mt-4">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          today={today}
          onEdit={onEdit}
          onUpdateStatus={onUpdateStatus}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}