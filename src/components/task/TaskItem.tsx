import { useState } from 'react';
import { Trash2, Calendar, AlertCircle, Pencil } from 'lucide-react';
import { parseISO } from 'date-fns';
import TaskForm from './TaskForm';
import { getDeadlineStatus, priorityLabels } from '../../tasks/details';
import type { Task, TaskStatus } from '../../types';

interface TaskItemProps {
  task: Task;
  today: string;
  onEdit: (id: string, fields: Pick<Task, 'title' | 'deadline' | 'priority'>) => void;
  onUpdateStatus: (id: string, newStatus: TaskStatus) => void;
  onDelete: (id: string) => void;
}

export default function TaskItem({ task, today, onEdit, onUpdateStatus, onDelete }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const deadlineStatus = getDeadlineStatus(task, today);

  if (isEditing) {
    return (
      <TaskForm
        task={task}
        onSave={fields => {
          onEdit(task.id, fields);
          setIsEditing(false);
        }}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  const cardClasses = `p-4 rounded-xl border transition-all ${
    task.status === 'DONE' 
      ? 'bg-gray-50 border-gray-200 opacity-75'
      : deadlineStatus === 'OVERDUE'
      ? 'bg-red-50 border-red-200'
      : deadlineStatus === 'TODAY'
      ? 'bg-orange-50 border-orange-200'
      : 'bg-white border-gray-200 hover:shadow-md'
  }`;

  return (
    <div className={cardClasses}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        <div className="flex-1">
          <h3 className={`font-semibold text-lg ${task.status === 'DONE' ? 'line-through text-gray-500' : 'text-gray-800'}`}>
            {task.title}
          </h3>
          
          <span className="inline-block bg-gray-100 text-gray-700 rounded-full px-2 py-0.5 mt-1 text-xs">
            Ưu tiên: {priorityLabels[task.priority ?? 'NORMAL']}
          </span>

          {task.deadline && (
            <div className={`flex items-center gap-1.5 text-sm mt-1.5 ${
              deadlineStatus === 'OVERDUE' ? 'text-red-600 font-medium'
              : deadlineStatus === 'TODAY' ? 'text-orange-600 font-medium'
              : 'text-gray-500'
            }`}>
              {deadlineStatus === 'OVERDUE' ? <AlertCircle className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
              <span>Hạn chót: {parseISO(task.deadline).toLocaleDateString('vi-VN')}</span>
              {deadlineStatus === 'OVERDUE' && <span className="ml-1 text-xs px-2 py-0.5 bg-red-100 rounded-full">Quá hạn</span>}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <select
            aria-label={`Trạng thái của ${task.title}`}
            value={task.status}
            onChange={(e) => onUpdateStatus(task.id, e.target.value as TaskStatus)}
            className={`text-sm rounded-lg border px-3 py-1.5 outline-none font-medium cursor-pointer ${
              task.status === 'TODO' ? 'bg-gray-100 text-gray-700 border-gray-300'
              : task.status === 'IN_PROGRESS' ? 'bg-blue-50 text-blue-700 border-blue-200'
              : 'bg-green-50 text-green-700 border-green-200'
            }`}
          >
            <option value="TODO">Cần làm</option>
            <option value="IN_PROGRESS">Đang làm</option>
            <option value="DONE">Hoàn thành</option>
          </select>

          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Sửa công việc"
          >
            <Pencil className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task.id)}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Xóa công việc"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>

      </div>
    </div>
  );
}