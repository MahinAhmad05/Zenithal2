import { Note } from '@/app/(tabs)/notes';
import colors from '@/constants/colors';
import { STORAGE_KEYS } from '@/constants/storage';
import { usePersistedState } from '@/hooks/usePersistedState';
import { HeaderBackButton } from '@react-navigation/elements';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions, Image,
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

  const handleSave = useCallback(() => {
    if (!currentNote) return;

    setNotes((currentNotes) =>
      currentNotes.map((n) =>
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
    router.back();
  }, [currentNote, title, content, setNotes, router]);

  //Header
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
          onPress={() => navigation.goBack()}
        />
      ),
      //Save-button
      headerRight: () => (
        <Pressable
          disabled={!hasChanges}
          onPress={handleSave}
          style={{
            paddingVertical: 8,
            paddingHorizontal: 16,
            backgroundColor: colors.charcoal,
            borderRadius: 8,
            borderWidth: 0.8,
            borderColor: colors.zenithalGold,
            marginRight: 10,
            opacity: hasChanges ? 1 : 0,
          }}
        >
          <Text style={{ color: colors.zenithalGray, fontSize: 16, fontWeight: '600' }}>
            Save
          </Text>
        </Pressable>
      ),
    });
  }, [navigation, hasChanges, handleSave]);


  // Track endringer
  useEffect(() => {
    if (currentNote) {
      const changed = title !== currentNote.title || content !== currentNote.content;
      setHasChanges(changed);
    }
  }, [title, content, currentNote]);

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
    fontSize: 30,
    fontWeight: '700',
    color: 'white',
    marginBottom: 10,
  },
  divider: {
    height: 1,
    backgroundColor: colors.zenithalGray,
    marginBottom: 15,
  },
  contentInput: {
    flex: 1,
    fontSize: 18,
    color: 'white',
    lineHeight: 24,
  },
});

export default NoteEditor;