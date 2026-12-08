import type { ChangeEvent } from 'react';
import { Download, Upload } from 'lucide-react';
import Swal from 'sweetalert2';
import type { Task } from '../../types';
import { parseBackup } from '../../tasks/details';

interface TaskBackupProps {
  tasks: Task[];
  onImport: (tasks: Task[]) => void;
}

export default function TaskBackup({ tasks, onImport }: TaskBackupProps) {
  const exportTasks = () => {
    const backup = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(backup);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'task-manager-backup.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importTasks = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    try {
      const importedTasks = parseBackup(await file.text());
      onImport(importedTasks);
      await Swal.fire({
        icon: 'success',
        title: 'Đã nhập bản sao lưu',
        text: 'Công việc đã có cùng mã được giữ nguyên.',
        confirmButtonText: 'Đóng',
      });
    } catch {
      await Swal.fire({
        icon: 'error',
        title: 'Không thể nhập bản sao lưu',
        text: 'Vui lòng chọn tệp JSON hợp lệ do Task Manager xuất ra.',
        confirmButtonText: 'Đóng',
      });
    }
  };

  const controlClasses = 'inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-50';

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={exportTasks} className={controlClasses}>
        <Download className="h-4 w-4" aria-hidden="true" /> Xuất JSON
      </button>
      <label className="relative cursor-pointer rounded-lg focus-within:ring-2 focus-within:ring-blue-500">
        <input type="file" accept=".json,application/json" onChange={importTasks} className="sr-only" />
        <span className={controlClasses}><Upload className="h-4 w-4" aria-hidden="true" /> Nhập JSON</span>
      </label>
    </div>
  );
}
