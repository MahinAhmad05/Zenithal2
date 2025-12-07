import { Note } from '@/app/(tabs)/notes';
import colors from '@/constants/colors';
import { STORAGE_KEYS } from '@/constants/storage';
import { usePersistedState } from '@/hooks/usePersistedState';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const NoteEditor = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{ noteId: string }>();
  const noteId = params.noteId;

  const [notes, setNotes, isLoadingNotes] = usePersistedState<Note[]>(
    STORAGE_KEYS.NOTES,
    []
  );

  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  // Finn notatet og initialiser lokale states
  useEffect(() => {
    if (!isLoadingNotes && noteId) {
      const note = notes.find(n => n.id === noteId);
      if (note) {
        setCurrentNote(note);
        setTitle(note.title);
        setContent(note.content);
      } else {
        // Note ikke funnet - gå tilbake
        router.back();
      }
    }
  }, [noteId, notes, isLoadingNotes, router]);

  // Track endringer
  useEffect(() => {
    if (currentNote) {
      const changed = title !== currentNote.title || content !== currentNote.content;
      setHasChanges(changed);
    }
  }, [title, content, currentNote]);

  const handleSave = () => {
    if (!currentNote) return;

    setNotes((currentNotes) => {
      return currentNotes.map(n => {
        if (n.id === currentNote.id) {
          return {
            ...n,
            title: title.trim(),
            content: content.trim(),
            updatedAt: Date.now(),
          };
        }
        return n;
      });
    });

    setHasChanges(false);
    router.back();
  };

  const handleBack = () => {
    router.back();
  };

  if (isLoadingNotes || !currentNote) {
    return (
      <SafeAreaView style={styles.page} edges={['top', 'bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.zenithalGold} />
          <Text style={{ color: colors.zenithalGray, marginTop: 10 }}>Loading note...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.page} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
        keyboardVerticalOffset={0}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleBack} style={styles.backButton}>
            <MaterialCommunityIcons
              name="arrow-left"
              size={28}
              color="white"
            />
          </Pressable>
          
          {hasChanges && (
            <Pressable onPress={handleSave} style={styles.saveButton}>
              <Text style={styles.saveButtonText}>Save</Text>
            </Pressable>
          )}
        </View>

        {/* Content */}
        <View style={styles.contentContainer}>
          <TextInput
            style={styles.titleInput}
            placeholder="Title"
            placeholderTextColor={colors.zenithalGray}
            value={title}
            onChangeText={setTitle}
            multiline={false}
            returnKeyType="next"
          />
          
          <View style={styles.divider} />
          
          <TextInput
            style={styles.contentInput}
            placeholder="Start writing..."
            placeholderTextColor={colors.zenithalGray}
            value={content}
            onChangeText={setContent}
            multiline={true}
            textAlignVertical="top"
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.charcoal,
  },
  backButton: {
    padding: 5,
  },
  saveButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.zenithalGold,
    borderRadius: 8,
  },
  saveButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
    padding: 20,
  },
  titleInput: {
    fontSize: 28,
    fontWeight: '700',
    color: 'white',
    marginBottom: 10,
  },
  divider: {
    height: 1,
    backgroundColor: colors.charcoal,
    marginBottom: 15,
  },
  contentInput: {
    flex: 1,
    fontSize: 17,
    color: 'white',
    lineHeight: 24,
  },
});

export default NoteEditor;