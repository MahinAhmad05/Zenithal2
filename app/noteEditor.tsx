
import { Note } from '@/app/(tabs)/notes';
import colors from '@/constants/colors';
import { STORAGE_KEYS } from '@/constants/storage';
import { usePersistedState } from '@/hooks/usePersistedState';
import { HeaderBackButton } from '@react-navigation/elements';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform, ScrollView, StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
const panGesture = Gesture.Pan().onUpdate(() => {
  // Vi trenger egentlig ikke gjøre noe her
  // Bare å ha gesturen gjør at ScrollView får drag først
});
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
        router.back();
      }
    }
  }, [noteId, notes, isLoadingNotes, router]);
  // Lagre notatet
  const saveNote = useCallback(() => {
    if (!currentNote || !hasChanges) return;
    setNotes(currentNotes =>
      currentNotes.map(n =>
        n.id === currentNote.id
          ? {
            ...n,
            title: title.trim(),
            content: content.trim(),
            updatedAt: Date.now(),
          }
          : n
      )
    );
    setHasChanges(false);
  }, [currentNote, title, content, hasChanges, setNotes]);
  // Lagre og gå tilbake
  const handleBack = useCallback(() => {
    saveNote();
    router.back();
  }, [saveNote, router]);
  // AppState autosave
  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state === 'inactive' || state === 'background') {
        saveNote();
      }
    });
    return () => sub.remove();
  }, [saveNote]);
  // Header med back-knapp som lagrer
  const navigation = useNavigation();
  const { width: screenWidth } = Dimensions.get('window');
  const backButtonSize = screenWidth * 0.075;
  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: () => '',
      headerBackTitle: '',
      headerStyle: { backgroundColor: colors.background },
      headerShadowVisible: false,
      headerLeft: (props: any) => (
        <HeaderBackButton
          {...props}
          backImage={() => (
            <Image
              source={require('@/assets/images/headerBack.png')}
              style={{ width: backButtonSize, height: backButtonSize }}
              resizeMode="contain"
            />
          )}
          onPress={handleBack}
        />
      ),
    });
  }, [navigation, handleBack]);
  // Track endringer
  useEffect(() => {
    if (currentNote) {
      const changed = title !== currentNote.title || content !== currentNote.content;
      setHasChanges(changed);
    }
  }, [title, content, currentNote]);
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
    <SafeAreaView style={styles.page} edges={[]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={0}
      >
        <GestureDetector gesture={panGesture}>
          <ScrollView
            contentContainerStyle={styles.contentContainer}
            keyboardShouldPersistTaps="handled" // trykk utenfor lukker tastaturet
            keyboardDismissMode="on-drag"       // dra ned for å lukke tastaturet på iOS
          >
            <TextInput
              style={styles.titleInput}
              placeholder="Title"
              placeholderTextColor={colors.zenithalGray}
              value={title}
              onChangeText={setTitle}
              onBlur={saveNote}
              multiline={false}
              returnKeyType="next"
            />
            <TextInput
              style={styles.contentInput}
              placeholder="Start writing..."
              placeholderTextColor={colors.zenithalGray}
              value={content}
              onChangeText={setContent}
              onBlur={saveNote}
              multiline
              textAlignVertical="top"
            />
          </ScrollView>
        </GestureDetector>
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
    paddingTop: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 500,
  },
  titleInput: {
    fontSize: 30,
    fontWeight: '700',
    color: 'white',
    marginBottom: 20,
  },
  contentInput: {
    flex: 1,
    fontSize: 16.5,
    color: 'white',
    lineHeight: 24,
  },
});
export default NoteEditor;
