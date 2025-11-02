import { Folder, Task } from '@/app/(tabs)/todo';

export const DEFAULT_FOLDER: Folder = {
  id: 'default-tasks-folder',
  name: 'Tasks',
  isDefault: true
};

export const DEFAULT_FOLDERS: Folder[] = [DEFAULT_FOLDER];
export const DEFAULT_TASKS: Task[] = [];