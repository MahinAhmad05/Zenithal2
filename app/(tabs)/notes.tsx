import ConfirmDeleteModal from '@/components/ConfirmDeleteModal';
import NoteItem, { NoteItemRef } from '@/components/NoteItem';
import colors from "@/constants/colors";
import { DEFAULT_NOTE_FOLDER, DEFAULT_NOTE_FOLDERS, DEFAULT_NOTES } from '@/constants/defaultData';
import { STORAGE_KEYS } from '@/constants/storage';
import { usePersistedState } from '@/hooks/usePersistedState';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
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
  useAnimatedStyle
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

export type Note = {
  id: string;
  title: string;
  content: string;
  folderId: string;
  createdAt: number;
  updatedAt: number;
};

export type NoteFolder = {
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
    <Pressable onPress={onDelete}>
      <Animated.View
        style={[
          {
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

const NotesScreen = () => {
  const router = useRouter();

  const [notes, setNotes, isLoadingNotes] = usePersistedState<Note[]>(
    STORAGE_KEYS.NOTES,
    DEFAULT_NOTES
  );

  const [folders, setFolders, isLoadingFolders] = usePersistedState<NoteFolder[]>(
    STORAGE_KEYS.NOTE_FOLDERS,
    DEFAULT_NOTE_FOLDERS
  );

  const [currentFolderId, setCurrentFolderId, isLoadingCurrentFolder] = usePersistedState<string>(
    STORAGE_KEYS.NOTE_CURRENT_FOLDER,
    DEFAULT_NOTE_FOLDER.id
  );

  const isLoading = isLoadingNotes || isLoadingFolders || isLoadingCurrentFolder;

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [isFolderMenuOpen, setIsFolderMenuOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [folderToDelete, setFolderToDelete] = useState<string | null>(null);

  // Ref for å lukke åpne swipeable notes
  const noteSwipeableRefs = useRef<{ [key: string]: NoteItemRef | null }>({});

  // Re-load notes fra AsyncStorage når skjermen kommer i fokus
  useFocusEffect(
    useCallback(() => {
      const reloadNotes = async () => {
        try {
          const storedValue = await AsyncStorage.getItem(STORAGE_KEYS.NOTES);
          if (storedValue !== null) {
            const parsed = JSON.parse(storedValue) as Note[];
            setNotes(parsed);
          }
        } catch (error) {
          console.error('Error reloading notes:', error);
        }
      };
      
      reloadNotes();
    }, [])
  );

  // Finn nåværende mappe
  const currentFolder = folders.find(f => f.id === currentFolderId) || folders[0];

  // Filtrer og sorter notes (nyeste først)
  const filteredNotes = notes
    .filter((note) => note.folderId === currentFolderId)
    .filter((note) => {
      if (!searchQuery) {
        return true;
      }
      const title = note.title || 'Untitled';
      return title
        .toLowerCase()
        .trim()
        .includes(searchQuery.toLowerCase().trim());
    })
    .sort((a, b) => b.createdAt - a.createdAt);

  // Metoder for handling
  const deleteNote = (noteId: string) => {
    setNotes((currentNotes) => currentNotes.filter(n => n.id !== noteId));
  };

  const handleAddNote = () => {
    closeAllSwipeables();
    const newNote: Note = {
      id: Date.now().toString() + Math.random().toString(36),
      title: '',
      content: '',
      folderId: currentFolderId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setNotes((cur) => [...cur, newNote]);
    // Naviger til editor
    router.push({
      pathname: '/noteEditor',
      params: { noteId: newNote.id }
    });
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    const newF: NoteFolder = {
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
    setNotes((cur) => cur.filter(n => n.folderId !== fid));
    setFolders((cur) => cur.filter(f => f.id !== fid));
    setFolderToDelete(null);
    setIsFolderMenuOpen(false);
  };

  const cancelDeleteFolder = () => {
    setFolderToDelete(null);
  };

  const handleOpenSearch = () => {
    setIsSearchVisible(true);
  };

  // Funksjon for å lukke alle swipeables
  const closeAllSwipeables = () => {
    Object.values(noteSwipeableRefs.current).forEach((ref) => {
      ref?.closeSwipeable?.();
    });
  };

  const handleNotePress = (noteId: string) => {
    closeAllSwipeables();
    router.push({
      pathname: '/noteEditor',
      params: { noteId }
    });
  };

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
            closeAllSwipeables();
          }}
        >
          <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
            <View style={styles.folderHeader}>
              <Pressable
                style={styles.folderButton}
                onPress={(e) => {
                  e?.stopPropagation?.();
                  closeAllSwipeables();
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

            {/* Kontainer for søkeikon + plussknapp */}
            <View style={styles.topRightButtonsContainer}>
              <Pressable
                onPress={(e) => {
                  e?.stopPropagation?.();
                  closeAllSwipeables();
                  handleOpenSearch();
                }}
                style={{ marginBottom: 8 }}
              >
                <MaterialCommunityIcons
                  name="magnify"
                  size={30}
                  color={colors.zenithalGray}
                />
              </Pressable>

              <Pressable
                onPress={() => {
                  handleAddNote();
                }}
              >
                <MaterialCommunityIcons
                  name="plus-circle"
                  size={60}
                  color="white"
                />
              </Pressable>
            </View>

            {/* Search input */}
            <View style={styles.searchContainer}>
              {isSearchVisible ? (
                <View style={styles.searchInputContainer}>
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search in notes..."
                    placeholderTextColor={colors.zenithalGray}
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

            {/* Liste over notes */}
            <FlatList
              data={filteredNotes}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, padding: 15, paddingBottom: 100 }}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Animated.View layout={CurvedTransition}>
                  <NoteItem
                    ref={(ref) => {
                      noteSwipeableRefs.current[item.id] = ref;
                    }}
                    note={item}
                    onPress={() => handleNotePress(item.id)}
                    onDelete={() => deleteNote(item.id)}
                    onSwipeableOpen={() => {
                      // Lukk alle andre swipeables når denne åpnes
                      Object.entries(noteSwipeableRefs.current).forEach(([id, ref]) => {
                        if (id !== item.id) {
                          ref?.closeSwipeable?.();
                        }
                      });
                    }}
                  />
                </Animated.View>
              )}
            />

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

export default NotesScreen;