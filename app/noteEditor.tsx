
import { Note } from '@/app/(tabs)/notes';
import colors from '@/constants/colors';
import { STORAGE_KEYS } from '@/constants/storage';
import { usePersistedState } from '@/hooks/usePersistedState';
import { HeaderBackButton } from '@react-navigation/elements';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Dimensions,
  Image,
  Keyboard,
  Platform,
  ScrollView,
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
  
  const scrollViewRef = useRef<ScrollView>(null);
  const contentInputRef = useRef<TextInput>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const contentHeight = useRef(0);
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
  // Keyboard listeners
  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);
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
  }, [navigation, handleBack, backButtonSize]);
  // Track endringer
  useEffect(() => {
    if (currentNote) {
      const changed = title !== currentNote.title || content !== currentNote.content;
      setHasChanges(changed);
    }
  }, [title, content, currentNote]);
  // Håndter når TextInput's størrelse endres (når bruker legger til linjer)
  const handleContentSizeChange = useCallback((event: any) => {
    const newHeight = event.nativeEvent.contentSize.height;
    contentHeight.current = newHeight;
    
    // Hvis tastaturet er åpent, scroll til bunnen
    if (keyboardHeight > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 50);
    }
  }, [keyboardHeight]);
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
    <View style={styles.page}>
      <SafeAreaView edges={[]} style={{ flex: 1 }}>
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={[
            styles.contentContainer,
            { paddingBottom: Math.max(keyboardHeight, 100) }
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          showsVerticalScrollIndicator={false}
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
            onSubmitEditing={() => {
              contentInputRef.current?.focus();
            }}
          />
          <TextInput
            ref={contentInputRef}
            style={styles.contentInput}
            placeholder="Start writing..."
            placeholderTextColor={colors.zenithalGray}
            value={content}
            onChangeText={setContent}
            onBlur={saveNote}
            multiline
            textAlignVertical="top"
            scrollEnabled={false}
            onContentSizeChange={handleContentSizeChange}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};
const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    padding: 20,
  },
  titleInput: {
    fontSize: 30,
    fontWeight: '700',
    color: 'white',
    marginBottom: 20,
  },
  contentInput: {
    fontSize: 16.5,
    color: 'white',
    lineHeight: 24,
    minHeight: 500,
  },
});
export default NoteEditor;
