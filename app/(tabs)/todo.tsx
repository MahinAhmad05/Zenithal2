import ConfirmDeleteModal from '@/components/ConfirmDeleteModal';
import NewTaskInput from '@/components/NewTaskInput';
import TaskListItem, { TaskListItemRef } from '@/components/TaskListItem';
import colors from "@/constants/colors";
import { DEFAULT_FOLDER, DEFAULT_FOLDERS, DEFAULT_TASKS } from '@/constants/defaultData';
import { STORAGE_KEYS } from '@/constants/storage';
import { usePersistedState } from '@/hooks/usePersistedState';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
  CurvedTransition,
  FadeInDown,
  FadeOutUp,
  SharedValue,
  useAnimatedStyle, useSharedValue
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

export type Task = {
  id: string;
  title: string;
  isFinished: boolean;
  folderId: string;
};

export type Folder = {
  id: string;
  name: string;
  isDefault?: boolean;
};

// Right swipe-action for slette mappe
const FolderRightActions = ({
  dragX,
  onDelete,
}: {
  dragX: SharedValue<number>;
  onDelete: () => void;
}) => {
  const animatedStyles = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: Math.max(dragX.value + 40, 0),
        },
      ],
    };
  });
  return (
        <Pressable
            onPress={onDelete}
        >
            <Animated.View
                style={[{
                    backgroundColor: '#ff2e2eff',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                },
                    animatedStyles,
                ]}
            >
                <MaterialCommunityIcons
                    name="delete"
                    size={24}
                    color="white"
                />
            </Animated.View>
        </Pressable>
  );
};

const TodoScreen = () => {
  const [tasks, setTasks, isLoadingTasks] = usePersistedState<Task[]>(
    STORAGE_KEYS.TODO_TASKS,
    DEFAULT_TASKS
  );

  const [folders, setFolders, isLoadingFolders] = usePersistedState<Folder[]>(
    STORAGE_KEYS.TODO_FOLDERS,
    DEFAULT_FOLDERS
  );

  const [currentFolderId, setCurrentFolderId, isLoadingCurrentFolder] = usePersistedState<string>(
    STORAGE_KEYS.TODO_CURRENT_FOLDER,
    DEFAULT_FOLDER.id
  );

  const isLoading = isLoadingTasks || isLoadingFolders || isLoadingCurrentFolder;

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [isFolderMenuOpen, setIsFolderMenuOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [folderToDelete, setFolderToDelete] = useState<string | null>(null);
  const [isDeletingFinished, setIsDeletingFinished] = useState(false);
  const [isTaskMenuOpen, setIsTaskMenuOpen] = useState(false);
  const [isAnySwipeableOpen, setIsAnySwipeableOpen] = useState(false);
  
  // Ref for å lukke åpne swipeable folders
  const swipeableRefs = useRef<{ [key: string]: any }>({});  
  // Ref for å lukke åpne swipeable tasks
  const taskSwipeableRefs = useRef<{ [key: string]: TaskListItemRef | null }>({});

  // Finn nåværende mappe
  const currentFolder = folders.find(f => f.id === currentFolderId) || folders[0];

  // Filtrer tasks
  const filteredTasks = tasks
    .filter((task) => task.folderId === currentFolderId)
    .filter((task) => {
      if (!searchQuery) {
        return true;
      }
      return task.title
        .toLowerCase()
        .trim()
        .includes(searchQuery.toLowerCase().trim());
    })
    .sort((a, b) => {
      if (a.isFinished === b.isFinished) {
        return 0;
      }
      return a.isFinished ? 1 : -1;
    });

  // Metoder for handling
  const onItemPressed = (taskId: string) => {
    closeAllSwipeables(); // Lukk swipeables når bruker trykker på en task
    setTasks((currentTasks) => {
      const updated = [...currentTasks];
      const idx = updated.findIndex(t => t.id === taskId);
      if (idx !== -1) {
        updated[idx].isFinished = !updated[idx].isFinished;
      }
      return updated;
    });
  };

  const deleteTask = (taskId: string) => {
    setTasks((currentTasks) => currentTasks.filter(t => t.id !== taskId));
  };

  const editTask = (taskId: string, newTitle: string) => {
    setTasks((currentTasks) => {
      const updated = [...currentTasks];
      const idx = updated.findIndex(t => t.id === taskId);
      if (idx !== -1) updated[idx].title = newTitle;
      return updated;
    });
  };

  const handleAddTask = (newTask: Omit<Task, 'folderId'>) => {
    const taskWithId: Task = {
      ...newTask,
      id: Date.now().toString() + Math.random().toString(36),
      folderId: currentFolderId,
    };
    setTasks((cur) => [...cur, taskWithId]);
    setIsAddingTask(false);
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    const newF: Folder = {
      id: Date.now().toString(),
      name: newFolderName.trim(),
    };
    setFolders((cur) => [...cur, newF]);
    setNewFolderName('');
    setIsCreatingFolder(false);
    setCurrentFolderId(newF.id);
    setIsFolderMenuOpen(false);
  };

  const handleSwitchFolder = (folderId: string) => {
    setCurrentFolderId(folderId);
    setIsFolderMenuOpen(false);
  };

  const deleteFolder = (folderId: string) => {
    setFolderToDelete(folderId);
  };

  const confirmDeleteFolder = () => {
    if (!folderToDelete) return;
    const fid = folderToDelete;
    if (fid === currentFolderId) {
      const rem = folders.filter(f => f.id !== fid);
      if (rem.length > 0) setCurrentFolderId(rem[0].id);
    }
    setTasks((cur) => cur.filter(t => t.folderId !== fid));
    setFolders((cur) => cur.filter(f => f.id !== fid));
    setFolderToDelete(null);
    setIsFolderMenuOpen(false);
  };

  const cancelDeleteFolder = () => {
    setFolderToDelete(null);
  };

  // Metoder for sletting av alle ferdige tasks
  const deleteAllFinishedTasks = () => {
    setIsDeletingFinished(true);
    setIsTaskMenuOpen(false);
  };

  const confirmDeleteFinished = () => {
    setTasks((cur) => cur.filter(t => !t.isFinished));
    setIsDeletingFinished(false);
  };

  const cancelDeleteFinished = () => {
    setIsDeletingFinished(false);
  };

  const handleOpenSearch = () => {
    setIsSearchVisible(true);
    setIsTaskMenuOpen(false);
  };

  // Funksjon for å lukke alle swipeables
  const closeAllSwipeables = () => {
    Object.values(swipeableRefs.current).forEach((ref) => {
      ref?.close?.();
    });
    Object.values(taskSwipeableRefs.current).forEach((ref) => {
      ref?.closeSwipeable?.();
    });
    // Sett state til false umiddelbart
    setIsAnySwipeableOpen(false);
  };

  const contentHeight = useSharedValue(0);
  const animatedStyleDropdown = useAnimatedStyle(() => ({
    height: contentHeight.value,
    opacity: contentHeight.value === 0 ? 0 : 1,
  }));

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.page}
    >
      {isLoading ? (
        <SafeAreaView edges={['bottom']} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.zenithalGold} />
          <Text style={{ color: colors.zenithalGray, marginTop: 10 }}>Loading...</Text>
        </SafeAreaView>
      ) : (
        <Pressable 
          style={{ flex: 1 }} 
          onPress={() => {
            if (isFolderMenuOpen) setIsFolderMenuOpen(false);
            if (isTaskMenuOpen) setIsTaskMenuOpen(false);
            closeAllSwipeables();
          }}
        >
          <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
            <View style={styles.folderHeader}>
              <Pressable
                style={styles.folderButton}
                onPress={(e) => {
                  e?.stopPropagation?.();
                  closeAllSwipeables(); // Lukk swipeables når folder-menyen åpnes
                  setIsFolderMenuOpen(!isFolderMenuOpen);
                }}
              >
                <Text style={styles.folderName}>{currentFolder.name}</Text>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={24}
                  color="white"
                  style={{ marginLeft: 8 }}
                />
              </Pressable>
              {isFolderMenuOpen && (
                <Animated.View
                  entering={FadeInDown.duration(250)}
                  exiting={FadeOutUp.duration(250)}
                  style={styles.folderDropdown}
                  onStartShouldSetResponder={() => true}
                  onTouchEnd={(e) => e.stopPropagation()}
                >
                  {folders.map((folder) => (
                    <Swipeable
                      key={folder.id}
                      renderRightActions={(_, dragX) => (
                        <FolderRightActions
                          dragX={dragX}
                          onDelete={() => deleteFolder(folder.id)}
                        />
                      )}
                    >
                      <Pressable
                        style={styles.folderOption}
                        onPress={() => handleSwitchFolder(folder.id)}
                      >
                        <Text
                          style={[
                            styles.folderOptionText,
                            currentFolderId === folder.id && styles.folderOptionTextActive,
                          ]}
                        >
                          {folder.name}
                        </Text>
                      </Pressable>
                    </Swipeable>
                  ))}
                  <Pressable
                    style={styles.createFolderButton}
                    onPress={() => {
                      setIsCreatingFolder(true);
                      setIsFolderMenuOpen(false);
                    }}
                  >
                    <MaterialCommunityIcons
                      name="plus"
                      size={20}
                      color={colors.zenithalGold}
                    />
                    <Text style={styles.createFolderText}>Folder</Text>
                  </Pressable>
                </Animated.View>
              )}
            </View>

            {/* Kontainer for menu + plussknapp */}
            <View style={styles.topRightButtonsContainer}>
              {isTaskMenuOpen && (
                <Animated.View
                  entering={FadeInDown.duration(250)}
                  exiting={FadeOutUp.duration(250)}
                  style={styles.taskMenu}
                  onStartShouldSetResponder={() => true}
                  onTouchEnd={(e) => e.stopPropagation()}
                >
                  <Pressable
                    style={styles.menuOption}
                    onPress={handleOpenSearch}
                  >
                    <MaterialCommunityIcons
                      name="magnify"
                      size={24}
                      color={colors.zenithalGray}
                    />
                    <Text style={styles.menuOptionText}>Search</Text>
                  </Pressable>
                  <View style={styles.menuDivider} />
                  <Pressable
                    style={styles.menuOption}
                    onPress={deleteAllFinishedTasks}
                  >
                    <MaterialCommunityIcons
                      name="broom"
                      size={24}
                      color={colors.zenithalGray}
                    />
                    <Text style={styles.menuOptionText}>Clear finished</Text>
                  </Pressable>
                </Animated.View>
              )}
              
              <Pressable
                onPress={(e) => {
                  e?.stopPropagation?.();
                  closeAllSwipeables(); // Lukk swipeables når task-menyen åpnes
                  setIsTaskMenuOpen(!isTaskMenuOpen);
                }}
                style={{ marginRight: 15 }}
              >
                <MaterialCommunityIcons
                  name="menu"
                  size={30}
                  color={colors.zenithalGray}
                  style={styles.menuButton}
                />
              </Pressable>

              <Pressable
                onPress={() => {
                  closeAllSwipeables(); // Lukk swipeables når bruker åpner "add task"
                  setIsAddingTask(true);
                }}
              >
                <MaterialCommunityIcons
                  name="plus-circle"
                  size={60}
                  color="white"
                />
              </Pressable>
            </View>

            {/* Search input (vises når isSearchVisible) */}
            <View style={styles.searchContainer}>
              {isSearchVisible ? (
                <View style={styles.searchInputContainer}>
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search in todos..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    autoFocus
                  />
                  <MaterialCommunityIcons
                    name="close"
                    size={24}
                    color={colors.zenithalGray}
                    onPress={() => {
                      setIsSearchVisible(false);
                      setSearchQuery('');
                    }}
                  />
                </View>
              ) : null}
            </View>

            {/* Liste over oppgaver */}
            <FlatList
              data={filteredTasks}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, padding: 15, paddingBottom: 100 }}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Animated.View layout={CurvedTransition}>
                  <TaskListItem
                    ref={(ref) => {
                      taskSwipeableRefs.current[item.id] = ref;
                    }}
                    task={item}
                    onItemPressed={() => onItemPressed(item.id)}
                    onDelete={() => deleteTask(item.id)}
                    onEdit={(newTitle) => editTask(item.id, newTitle)}
                    onEditStart={closeAllSwipeables}
                    onSwipeableOpen={() => {
                      // Lukk alle andre swipeables når denne åpnes
                      Object.entries(taskSwipeableRefs.current).forEach(([id, ref]) => {
                        if (id !== item.id) {
                          ref?.closeSwipeable?.();
                        }
                      });
                      setIsAnySwipeableOpen(true);
                    }}
                    onSwipeableClose={() => setIsAnySwipeableOpen(false)}
                  />
                </Animated.View>
              )}
            />

            {/* Modal for legge til ny ToDo */}
            <Modal
              visible={isAddingTask}
              transparent={true}
              animationType="slide"
              onRequestClose={() => setIsAddingTask(false)}
            >
              <Pressable
                style={styles.modalOverlay}
                onPress={() => setIsAddingTask(false)}
              >
                <KeyboardAvoidingView
                  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                  style={styles.modalKeyboardAvoid}
                >
                  <Pressable onPress={(e) => e.stopPropagation()}>
                    <View style={styles.modalContent}>
                      <NewTaskInput
                        onAdd={handleAddTask}
                        onCancel={() => setIsAddingTask(false)}
                      />
                    </View>
                  </Pressable>
                </KeyboardAvoidingView>
              </Pressable>
            </Modal>

            {/* Modal for å lage ny mappe */}
            <Modal
              visible={isCreatingFolder}
              transparent={true}
              animationType="slide"
              onRequestClose={() => setIsCreatingFolder(false)}
            >
              <Pressable
                style={styles.modalOverlay}
                onPress={() => setIsCreatingFolder(false)}
              >
                <KeyboardAvoidingView
                  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                  style={styles.modalKeyboardAvoid}
                >
                  <Pressable onPress={(e) => e.stopPropagation()}>
                    <View style={styles.modalContent}>
                      <View style={styles.folderInputContainer}>
                        <TextInput
                          style={styles.folderInput}
                          placeholder="Folder name"
                          placeholderTextColor={colors.zenithalGray}
                          value={newFolderName}
                          onChangeText={setNewFolderName}
                          autoFocus
                          onSubmitEditing={handleCreateFolder}
                          returnKeyType="done"
                        />
                      </View>
                      <View style={styles.folderButtonContainer}>
                        <Pressable onPress={handleCreateFolder}>
                          <MaterialCommunityIcons
                            name="arrow-up-circle"
                            size={38}
                            color='white'
                          />
                        </Pressable>
                      </View>
                    </View>
                  </Pressable>
                </KeyboardAvoidingView>
              </Pressable>
            </Modal>

            {/* Bekreft sletting modal - folders */}
            <ConfirmDeleteModal
              visible={folderToDelete !== null}
              onConfirm={confirmDeleteFolder}
              onCancel={cancelDeleteFolder}
            />

            {/* Bekreft sletting modal - finished tasks */}
            <ConfirmDeleteModal
              visible={isDeletingFinished}
              onConfirm={confirmDeleteFinished}
              onCancel={cancelDeleteFinished}
            />
          </SafeAreaView>
        </Pressable>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.background,
    flex: 1,
  },
  folderHeader: {
    paddingHorizontal: 10,
    paddingVertical: 15,
  },
  folderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
  },
  folderName: {
    fontSize: 36,
    fontWeight: '700',
    color: 'white',
  },
  folderDropdown: {
    alignSelf: 'flex-start',
    marginTop: 10,
    marginLeft: 5,
    overflow: 'hidden',
    backgroundColor: colors.charcoal,
    borderRadius: 10,
  },
  folderOption: {
    alignSelf: 'flex-start',
    paddingVertical: 12,
    paddingLeft: 20,
    paddingRight: 70,
  },
  folderOptionText: {
    fontSize: 20,
    color: colors.zenithalGray,
  },
  folderOptionTextActive: {
    color: 'white',
    fontWeight: '600',
  },
  createFolderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingLeft: 10,
    gap: 8,
  },
  createFolderText: {
    fontSize: 17,
    color: colors.zenithalGold,
    fontWeight: '600',
  },
  topRightButtonsContainer: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    flexDirection: 'column',
    alignItems: 'flex-end',
    zIndex: 1000,
    elevation: 1000,
    gap: 8,
  },
  taskMenu: {
    backgroundColor: colors.charcoal,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 8,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    gap: 10,
  },
  menuOptionText: {
    fontSize: 16,
    color: colors.zenithalGray,
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.background,
  },
  menuButton: {
    paddingRight: 0,
  },
  searchContainer: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 10,
    alignItems: 'flex-end',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderBottomWidth: 2,
    borderBottomColor: colors.charcoal,
    paddingHorizontal: 10,
    paddingVertical: 8,
    width: '100%',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.zenithalGray,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalKeyboardAvoid: {
    width: '100%',
  },
  modalContent: {
    backgroundColor: colors.charcoal,
    padding: 20,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    borderTopWidth: 0.8,
    borderTopColor: colors.zenithalGold,
  },
  folderInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    paddingBottom: 20,
  },
  folderInput: {
    color: 'white',
    fontSize: 18,
    flex: 1,
  },
  folderButtonContainer: {
    alignItems: 'flex-end',
  },
});

export default TodoScreen;