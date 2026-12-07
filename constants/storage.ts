export const STORAGE_KEYS = {
  TODO_TASKS: '@todo_tasks',
  TODO_FOLDERS: '@todo_folders',
  TODO_CURRENT_FOLDER: '@todo_current_folder',
  NOTES_FOLDERS: '@notes_folders',
  NOTES_ITEMS: '@notes_items',
  // Kept as 'hasCompletedOnboarding' so existing installs keep their onboarding status
  ONBOARDING_COMPLETED: 'hasCompletedOnboarding',
} as const;