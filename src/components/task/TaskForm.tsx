import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { PlusCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import { format } from 'date-fns';
import { priorityLabels } from '../../tasks/details';
import type { Task, TaskPriority } from '../../types';

type TaskFields = Pick<Task, 'title' | 'deadline' | 'priority'>;

type TaskFormProps =
  | { task?: undefined; onSave: (fields: TaskFields) => void }
  | { task: Task; onSave: (fields: TaskFields) => void; onCancel: () => void };

export default function TaskForm(props: TaskFormProps) {
  const { task, onSave } = props;
  const id = useId();
  const [title, setTitle] = useState(task?.title ?? '');
  const [deadline, setDeadline] = useState(task?.deadline ?? '');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'NORMAL');
  const today = format(new Date(), 'yyyy-MM-dd');
  const minDeadline = task?.deadline && task.deadline < today ? task.deadline : today;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;

    if (deadline && deadline < today && deadline !== task?.deadline) {
      await Swal.fire({
        icon: 'error',
        title: 'Hạn chót không hợp lệ',
        text: 'Vui lòng chọn ngày hôm nay hoặc một ngày trong tương lai.',
      });
      return;
    }

    if (!task && !deadline) {
      const result = await Swal.fire({
        title: 'Chưa chọn hạn chót',
        text: 'Bạn có muốn lưu công việc không có hạn chót không?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Có, cứ lưu!',
        cancelButtonText: 'Chọn hạn chót',
      });
      if (!result.isConfirmed) return;
    }

    onSave({ title: title.trim(), deadline: deadline || undefined, priority });
    if (!task) {
      setTitle('');
      setDeadline('');
      setPriority('NORMAL');
    }
  };

  return (
    <section className={task ? 'p-4 rounded-xl bg-white border border-blue-200' : 'bg-white p-7 rounded-2xl shadow-sm border border-gray-100'}>
      <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2.5">
        {!task && <PlusCircle className="w-6 h-6 text-blue-500" />}
        {task ? 'Sửa công việc' : 'Thêm công việc mới'}
      </h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor={`${id}-title`} className="block text-sm font-medium text-gray-600 mb-1.5">
            Tên công việc <span className="text-red-500">*</span>
          </label>
          <input
            id={`${id}-title`}
            value={title}
            onChange={event => setTitle(event.target.value)}
            type="text"
            placeholder="VD: Học TypeScript cơ bản..."
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none"
            required
          />
        </div>

        <div>
          <label htmlFor={`${id}-deadline`} className="block text-sm font-medium text-gray-600 mb-1.5">
            Hạn chót <span className="text-xs font-normal text-gray-400">(Không bắt buộc)</span>
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              id={`${id}-deadline`}
              value={deadline}
              onChange={event => setDeadline(event.target.value)}
              type="date"
              min={minDeadline}
              className="min-w-0 flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none"
            />
            {deadline && (
              <button type="button" onClick={() => setDeadline('')} className="text-sm text-blue-700 hover:underline">
                Bỏ hạn chót
              </button>
            )}
          </div>
        </div>

        <div>
          <label htmlFor={`${id}-priority`} className="block text-sm font-medium text-gray-600 mb-1.5">
            Độ ưu tiên
          </label>
          <select
            id={`${id}-priority`}
            value={priority}
            onChange={event => setPriority(event.target.value as TaskPriority)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none"
          >
            {Object.entries(priorityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-5 rounded-xl"
          >
            {task ? 'Lưu thay đổi' : 'Thêm công việc'}
          </button>
          {props.task && (
            <button type="button" onClick={props.onCancel} className="rounded-xl border border-gray-200 px-5 py-3 hover:bg-gray-50">
              Hủy
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
