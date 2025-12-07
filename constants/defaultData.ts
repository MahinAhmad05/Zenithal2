import { Note, NoteFolder } from '@/app/(tabs)/notes';
import { Folder, Task } from '@/app/(tabs)/todo';

export const DEFAULT_FOLDER: Folder = {
  id: 'default-tasks-folder',
  name: 'Tasks',
  isDefault: true
};

export const DEFAULT_FOLDERS: Folder[] = [DEFAULT_FOLDER];
export const DEFAULT_TASKS: Task[] = [];


// NOTES DEFAULTS
export const DEFAULT_NOTE_FOLDER: NoteFolder = {
  id: 'default-note-folder',
  name: 'My Notes',
  isDefault: true,
};

export const DEFAULT_NOTE_FOLDERS: NoteFolder[] = [DEFAULT_NOTE_FOLDER];

export const DEFAULT_NOTES: Note[] = [
  {
    id: '1',
    title: 'Welcome to Notes',
    content: 'This is your first note. Tap to edit, or swipe left to delete.',
    folderId: DEFAULT_NOTE_FOLDER.id,
    createdAt: Date.now() - 1000,
    updatedAt: Date.now() - 1000,
  },
];