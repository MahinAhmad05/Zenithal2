import ConfirmDeleteModal from '@/components/ConfirmDeleteModal';
import NewTaskInput from '@/components/NewTaskInput';
import TaskListItem from '@/components/TaskListItem';
import colors from "@/constants/colors";
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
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
import { default as Animated, CurvedTransition, default as Reanimated, SharedValue, useAnimatedStyle } from 'react-native-reanimated';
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

// NY: RightActions komponent for folder delete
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
    <Animated.View
      style={[{
        backgroundColor: '#ff2e2eff',
        alignItems: 'center',
        flexDirection: 'row',
        paddingHorizontal: 20,
      },
        animatedStyles,
      ]}
    >
      <MaterialCommunityIcons
        onPress={onDelete}
        name="delete"
        size={26}
        color="white"
      />
    </Animated.View>
  );
};

const dummyFolders: Folder[] = [
  { id: '1', name: 'ToDo' },
  { id: '2', name: 'Skole' },
];

const dummyTasks: Task[] = [
  {
    id: '1',
    title: 'ToDo 1',
    isFinished: true,
    folderId: '1',
  },
  {
    id: '2',
    title: 'ToDo 2',
    isFinished: false,
    folderId: '1',
  },
  {
    id: '3',
    title: 'ToDo 3',
    isFinished: false,
    folderId: '1',
  },
  {
    id: '4',
    title: 'ToDo 4',
    isFinished: false,
    folderId: '2',
  },
  {
    id: '5',
    title: 'ToDo 5',
    isFinished: false,
    folderId: '2',
  },
];

const TodoScreen = () => {
  const [tasks, setTasks] = useState<Task[]>(dummyTasks);
  const [folders, setFolders] = useState<Folder[]>(dummyFolders);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [currentFolderId, setCurrentFolderId] = useState('1');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [isFolderMenuOpen, setIsFolderMenuOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [folderToDelete, setFolderToDelete] = useState<string | null>(null); //State for confirmation modal

  //Finne nåværende mappenavn
  const currentFolder = folders.find(f => f.id === currentFolderId) || folders[0];

  //Filtrer tasks basert på nåværende mappe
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
      // Sorter slik at isFinished tasks kommer sist
      if (a.isFinished === b.isFinished) {
        return 0;
      }
      return a.isFinished ? 1 : -1;
    });

  //METODER:
  //Tasks identifiseres med ID - når trykker på sirkel.
  const onItemPressed = (taskId: string) => {
    setTasks((currentTasks) => {
      const updatedTasks = [...currentTasks];
      const taskIndex = updatedTasks.findIndex(t => t.id === taskId);
      if (taskIndex !== -1) {
        updatedTasks[taskIndex].isFinished = !updatedTasks[taskIndex].isFinished;
      }
      return updatedTasks;
    });
  };

  //Slette-metode for tasks
  const deleteTask = (taskId: string) => {
    setTasks((currentTasks) => {
      return currentTasks.filter(t => t.id !== taskId);
    });
  };

  //Edit-metode, edite ved å trykke på
  const editTask = (taskId: string, newTitle: string) => {
    setTasks((currentTasks) => {
      const updatedTasks = [...currentTasks];
      const taskIndex = updatedTasks.findIndex(t => t.id === taskId);
      if (taskIndex !== -1) {
        updatedTasks[taskIndex].title = newTitle;
      }
      return updatedTasks;
    });
  };

  //Legge til task
  const handleAddTask = (newTask: Omit<Task, 'folderId'>) => {
    //Generer unik id når task legges til, og sett folderId
    const taskWithId: Task = {
      ...newTask,
      id: Date.now().toString() + Math.random().toString(36),
      folderId: currentFolderId, //Knytt task til nåværende mappe
    };
    setTasks((currentTasks) => [...currentTasks, taskWithId]);
    setIsAddingTask(false);
  };

  //Lage ny mappe
  const handleCreateFolder = () => {
    if (!newFolderName.trim()) {
      return;
    }
    const newFolder: Folder = {
      id: Date.now().toString(),
      name: newFolderName.trim(),
    };
    setFolders((currentFolders) => [...currentFolders, newFolder]);
    setNewFolderName('');
    setIsCreatingFolder(false);
    setCurrentFolderId(newFolder.id); //Bytt til den nye mappen
    setIsFolderMenuOpen(false);
  };

  //Bytte mappe
  const handleSwitchFolder = (folderId: string) => {
    setCurrentFolderId(folderId);
    setIsFolderMenuOpen(false);
  };

  //ENDRET - deleteFolder åpner confirmation modal i stedet for å slette direkte
  const deleteFolder = (folderId: string) => {
    setFolderToDelete(folderId);
  };

  //confirmDeleteFolder - Utfører den faktiske slettingen etter bekreftelse
  const confirmDeleteFolder = () => {
    if (!folderToDelete) return;
    const folderId = folderToDelete;

    // Hvis man sletter mappen man er i, bytt til første gjenværende mappe
    if (folderId === currentFolderId) {
      const remainingFolders = folders.filter(f => f.id !== folderId);
      if (remainingFolders.length > 0) {
        setCurrentFolderId(remainingFolders[0].id);
      }
    }

    // Slett alle tasks i mappen
    setTasks((currentTasks) => {
      return currentTasks.filter(t => t.folderId !== folderId);
    });

    // Slett mappen
    setFolders((currentFolders) => {
      return currentFolders.filter(f => f.id !== folderId);
    });

    setFolderToDelete(null);
    setIsFolderMenuOpen(false);
  };

  //Avbryt sletting
  const cancelDeleteFolder = () => {
    setFolderToDelete(null);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.page}
    >
      <SafeAreaView
        edges={['bottom']}
        style={{ flex: 1 }}
      >

        {/* Folder header med dropdown */}
        <View style={styles.folderHeader}>
          <Pressable
            style={styles.folderButton}
            onPress={() => setIsFolderMenuOpen(!isFolderMenuOpen)}
          >
            <Text style={styles.folderName}>{currentFolder.name}</Text>
            <MaterialCommunityIcons
              name="chevron-down"
              size={24}
              color="white"
              style={{ marginLeft: 8 }}
            />
          </Pressable>

          {/* Folder dropdown menu */}
          {isFolderMenuOpen && (
            <View style={styles.folderDropdown}>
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
                    style={[
                      styles.folderOption,
                      currentFolderId === folder.id && styles.folderOptionActive,
                    ]}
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

              {/* Knapp for å lage ny mappe */}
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
                <Text style={styles.createFolderText}>New Folder</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Søkeboks */}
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
          ) : (
            <MaterialCommunityIcons
              name="magnify"
              size={28}
              color={colors.zenithalGray}
              onPress={() => setIsSearchVisible(true)}
              style={styles.searchIcon}
            />
          )}
        </View>

        {/* Lista av ToDos */}
        <FlatList
          data={filteredTasks}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, padding: 15, paddingBottom: 60 }}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Reanimated.View layout={CurvedTransition}>
              <TaskListItem
                task={item}
                onItemPressed={() => onItemPressed(item.id)}
                onDelete={() => deleteTask(item.id)}
                onEdit={(newTitle) => editTask(item.id, newTitle)}
              />
            </Reanimated.View>
          )}
        />

        {/* Knapp for legge til ny ToDo */}
        <Pressable
          style={styles.addToDoButton}
          onPress={() => setIsAddingTask(true)}
        >
          <MaterialCommunityIcons
            name="plus-circle"
            size={60}
            color='white'
          />
        </Pressable>

        {/* Legge til ny ToDo: boks over tastaturet */}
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
                    <Pressable
                      onPress={handleCreateFolder}
                    >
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

        {/*Confirmation modal for folder delete*/}
        <ConfirmDeleteModal
          visible={folderToDelete !== null}
          onConfirm={confirmDeleteFolder}
          onCancel={cancelDeleteFolder}
        />

      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.background,
    flex: 1,
  },
  
  folderHeader: {
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 10,
    zIndex: 100,
  },
  folderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.zenithalGold,
  },
  folderName: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  folderDropdown: {
    backgroundColor: colors.charcoal,
    borderRadius: 10,
    marginTop: 5,
    borderWidth: 1,
    borderColor: colors.zenithalGold,
    overflow: 'hidden',
  },
  folderOption: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.background,
  },
  folderOptionActive: {
    backgroundColor: colors.zenithalGold,
  },
  folderOptionText: {
    fontSize: 16,
    color: colors.zenithalGray,
  },
  folderOptionTextActive: {
    color: colors.charcoal,
    fontWeight: '600',
  },
  createFolderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    gap: 10,
  },
  createFolderText: {
    fontSize: 16,
    color: colors.zenithalGold,
    fontWeight: '600',
  },
  
  searchContainer: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 10,
    alignItems: 'flex-end',
  },
  searchIcon: {
    padding: 5,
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
    color: colors.zenithalGray
  },

  addToDoButton: {
    position: 'absolute',
    bottom: 100,
    right: 20,
  },
  
  //Begge modals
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