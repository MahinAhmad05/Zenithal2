import { Note } from '@/app/(tabs)/notes';
import colors from '@/constants/colors';
import { STORAGE_KEYS } from '@/constants/storage';
import { usePersistedState } from '@/hooks/usePersistedState';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { HeaderBackButton } from '@react-navigation/elements';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Dimensions,
  Image,
  InteractionManager,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type BlockType = 'h1' | 'h2' | 'normal' | 'bullet';

type Block = {
  id: string;
  type: BlockType;
  text: string;
};

// ─────────────────────────────────────────────────────────────────────────────
// Helpers – parse / serialize
// ─────────────────────────────────────────────────────────────────────────────

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

/** Turn the stored plain-text (markdown-ish) string into a list of blocks. */
const parseContent = (raw: string): Block[] => {
  if (!raw) return [{ id: uid(), type: 'normal', text: '' }];

  const blocks = raw.split('\n').map((line): Block => {
    if (line.startsWith('# '))  return { id: uid(), type: 'h1',     text: line.slice(2) };
    if (line.startsWith('## ')) return { id: uid(), type: 'h2',     text: line.slice(3) };
    if (line.startsWith('- '))  return { id: uid(), type: 'bullet', text: line.slice(2) };
    return { id: uid(), type: 'normal', text: line };
  });

  return blocks.length ? blocks : [{ id: uid(), type: 'normal', text: '' }];
};

/** Turn the block list back into the stored string. */
const serializeBlocks = (blocks: Block[]): string =>
  blocks
    .map((b) => {
      if (b.type === 'h1')     return `# ${b.text}`;
      if (b.type === 'h2')     return `## ${b.text}`;
      if (b.type === 'bullet') return `- ${b.text}`;
      return b.text;
    })
    .join('\n');

// ─────────────────────────────────────────────────────────────────────────────
// Block → TextInput style
// ─────────────────────────────────────────────────────────────────────────────

const blockTextStyle = (type: BlockType) => {
  switch (type) {
    case 'h1':
      return { fontSize: 26, fontWeight: '700' as const, color: 'white', lineHeight: 36 };
    case 'h2':
      return { fontSize: 20, fontWeight: '600' as const, color: 'white', lineHeight: 30 };
    default:
      return { fontSize: 17, fontWeight: '400' as const, color: 'white', lineHeight: 25 };
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Toolbar
// ─────────────────────────────────────────────────────────────────────────────

type ToolbarProps = {
  activeType: BlockType | null;
  onSelectType: (type: BlockType) => void;
};

const Toolbar = ({ activeType, onSelectType }: ToolbarProps) => {
  type BtnDef = { type: BlockType; label: React.ReactNode };

  const buttons: BtnDef[] = [
    {
      type: 'h1',
      label: (
        <Text
          style={[
            toolbarStyles.label,
            toolbarStyles.labelH1,
            activeType === 'h1' && toolbarStyles.labelActive,
          ]}
        >
          H1
        </Text>
      ),
    },
    {
      type: 'h2',
      label: (
        <Text
          style={[
            toolbarStyles.label,
            toolbarStyles.labelH2,
            activeType === 'h2' && toolbarStyles.labelActive,
          ]}
        >
          H2
        </Text>
      ),
    },
    {
      type: 'normal',
      label: (
        <Text
          style={[
            toolbarStyles.label,
            toolbarStyles.labelNormal,
            activeType === 'normal' && toolbarStyles.labelActive,
          ]}
        >
          Aa
        </Text>
      ),
    },
    {
      type: 'bullet',
      label: (
        <MaterialCommunityIcons
          name="format-list-bulleted"
          size={22}
          color={activeType === 'bullet' ? colors.zenithalGold : colors.zenithalGray}
        />
      ),
    },
  ];

  return (
    <View style={toolbarStyles.container}>
      {buttons.map(({ type, label }) => (
        <Pressable
          key={type}
          onPress={() => onSelectType(type)}
          style={[
            toolbarStyles.btn,
            activeType === type && toolbarStyles.btnActive,
          ]}
        >
          {label}
        </Pressable>
      ))}
    </View>
  );
};

const toolbarStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.charcoal,
    backgroundColor: colors.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 4,
  },
  btn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 46,
  },
  btnActive: {
    backgroundColor: colors.charcoal,
  },
  label: {
    color: colors.zenithalGray,
    fontWeight: '600',
  },
  labelH1: { fontSize: 20 },
  labelH2: { fontSize: 16 },
  labelNormal: { fontSize: 14 },
  labelActive: { color: colors.zenithalGold },
});

// ─────────────────────────────────────────────────────────────────────────────
// NoteEditor
// ─────────────────────────────────────────────────────────────────────────────

const NoteEditor = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{ noteId: string }>();
  const navigation = useNavigation();
  const { width: screenWidth } = Dimensions.get('window');

  const [notes, setNotes, isLoadingNotes] = usePersistedState<Note[]>(STORAGE_KEYS.NOTES, []);
  const [title, setTitle] = useState('');
  const [blocks, setBlocks] = useState<Block[]>([{ id: uid(), type: 'normal', text: '' }]);
  const [isReady, setIsReady] = useState(false);
  const [focusedBlockId, setFocusedBlockId] = useState<string | null>(null);

  const titleRef = useRef<TextInput>(null);
  const inputRefs = useRef<Record<string, TextInput | null>>({});
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Keep a ref so saveNote always reads the latest data without stale closures
  const dataRef = useRef({ title: '', blocks: [] as Block[], id: '' });

  // ── Load note ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isLoadingNotes && params.noteId) {
      const note = notes.find((n) => n.id === params.noteId);
      if (note) {
        const parsedBlocks = parseContent(note.content);
        setTitle(note.title);
        setBlocks(parsedBlocks);
        dataRef.current = { title: note.title, blocks: parsedBlocks, id: note.id };
        setIsReady(true);
      } else {
        router.back();
      }
    }
  }, [params.noteId, isLoadingNotes]);

  // ── Save ─────────────────────────────────────────────────────────────────
  const saveNote = useCallback(() => {
    const { id, title: t, blocks: b } = dataRef.current;
    if (!id) return;
    const content = serializeBlocks(b);
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, title: t.trim(), content, updatedAt: Date.now() } : n
      )
    );
  }, [setNotes]);

  // Auto-save 1 s after last change
  useEffect(() => {
    if (!isReady) return;
    dataRef.current.title = title;
    dataRef.current.blocks = blocks;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(saveNote, 1000);
  }, [title, blocks, isReady]);

  // Save when app goes to background
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') saveNote();
    });
    return () => sub.remove();
  }, [saveNote]);

  // ── Header ───────────────────────────────────────────────────────────────
  useLayoutEffect(() => {
    const backButtonSize = screenWidth * 0.075;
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
          onPress={() => {
            saveNote();
            router.back();
          }}
        />
      ),
    });
  }, [navigation, screenWidth, saveNote]);

  // ── Block helpers ────────────────────────────────────────────────────────

  const focusBlock = (id: string, delay = 0) => {
    // Let any in-flight state updates and layout passes finish before
    // transferring focus — prevents the keyboard from briefly dismissing.
    InteractionManager.runAfterInteractions(() => {
      if (delay > 0) {
        setTimeout(() => inputRefs.current[id]?.focus(), delay);
      } else {
        inputRefs.current[id]?.focus();
      }
    });
  };

  /**
   * Called on every keystroke.
   * If the new text contains a newline (Enter on a multiline input), we split
   * the block at that position instead of inserting a literal newline character.
   */
  const handleBlockChange = (id: string, text: string, index: number) => {
    const newlineIndex = text.indexOf('\n');
    if (newlineIndex === -1) {
      // Normal edit — just update the text.
      setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, text } : b)));
      return;
    }

    // Split at the newline: keep left half in current block, right half in new block.
    const before = text.slice(0, newlineIndex);
    const after = text.slice(newlineIndex + 1);
    const currentBlock = blocks[index];
    const newType: BlockType = currentBlock.type === 'bullet' ? 'bullet' : 'normal';
    const newBlock: Block = { id: uid(), type: newType, text: after };

    setBlocks((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], text: before };
      next.splice(index + 1, 0, newBlock);
      return next;
    });
    focusBlock(newBlock.id);
  };

  /** Backspace on an empty block removes it and focuses the previous block. */
  const handleBlockKeyPress = (
    index: number,
    key: string,
    blockId: string
  ) => {
    if (key !== 'Backspace') return;
    if (blocks[index].text !== '') return;
    if (blocks.length === 1) return; // always keep at least one block

    const targetIndex = Math.max(index - 1, 0);
    const targetId = blocks[targetIndex].id;

    setBlocks((prev) => prev.filter((b) => b.id !== blockId));
    focusBlock(targetId);
  };

  // ── Toolbar handler ──────────────────────────────────────────────────────

  /**
   * Toggle the focused block's type.
   * Pressing the already-active type (except 'normal') reverts to 'normal'.
   */
  const handleSelectType = (type: BlockType) => {
    if (!focusedBlockId) return;
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== focusedBlockId) return b;
        const next = b.type === type && type !== 'normal' ? 'normal' : type;
        return { ...b, type: next };
      })
    );
    // Keep focus in the input after pressing a toolbar button
    if (focusedBlockId) focusBlock(focusedBlockId, 0);
  };

  const focusedBlock = blocks.find((b) => b.id === focusedBlockId) ?? null;

  // ── Render ───────────────────────────────────────────────────────────────

  if (isLoadingNotes || !isReady) {
    return (
      <View style={[styles.page, styles.centered]}>
        <ActivityIndicator size="large" color={colors.zenithalGold} />
      </View>
    );
  }

  return (
    <SafeAreaView edges={['bottom']} style={styles.page}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
      >
        {/* ── Scrollable content ── */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
        >
          {/* Title */}
          <TextInput
            ref={titleRef}
            style={styles.titleInput}
            placeholder="Title"
            placeholderTextColor={colors.zenithalGray}
            value={title}
            onChangeText={(text) => {
              // Prevent newline in title — Enter moves focus to first block
              if (text.includes('\n')) {
                setTitle(text.replace(/\n/g, ''));
                const first = blocks[0];
                if (first) focusBlock(first.id);
                return;
              }
              setTitle(text);
            }}
            multiline
            scrollEnabled={false}
            blurOnSubmit={false}
            onFocus={() => setFocusedBlockId(null)}
          />

          {/* Blocks */}
          {blocks.map((block, index) => (
            <View key={block.id} style={styles.blockRow}>
              {/* Bullet marker */}
              {block.type === 'bullet' && (
                <Text style={styles.bullet}>•</Text>
              )}

              <TextInput
                ref={(r) => {
                  inputRefs.current[block.id] = r;
                }}
                style={[styles.blockInput, blockTextStyle(block.type)]}
                value={block.text}
                onChangeText={(text) => handleBlockChange(block.id, text, index)}
                onFocus={() => setFocusedBlockId(block.id)}
                placeholder={
                  index === 0 && blocks.length === 1 ? 'Start writing...' : ''
                }
                placeholderTextColor={colors.zenithalGray}
                multiline
                scrollEnabled={false}
                textAlignVertical="top"
                blurOnSubmit={false}
                onKeyPress={({ nativeEvent }) =>
                  handleBlockKeyPress(index, nativeEvent.key, block.id)
                }
              />
            </View>
          ))}

          {/* Tap dead-space at the bottom to focus the last block */}
          <Pressable
            style={styles.bottomTapArea}
            onPress={() => {
              const last = blocks[blocks.length - 1];
              if (last) focusBlock(last.id, 0);
            }}
          />
        </ScrollView>

        {/* ── Toolbar (pinned above keyboard) ── */}
        <Toolbar
          activeType={focusedBlockId ? (focusedBlock?.type ?? null) : null}
          onSelectType={handleSelectType}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 20,
  },
  titleInput: {
    fontSize: 30,
    fontWeight: '700',
    color: 'white',
    marginBottom: 20,
  },
  blockRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  bullet: {
    color: 'white',
    fontSize: 17,
    lineHeight: 25,
    marginRight: 8,
    paddingTop: Platform.OS === 'ios' ? 2 : 4,
  },
  blockInput: {
    flex: 1,
  },
  bottomTapArea: {
    minHeight: 200,
  },
});

export default NoteEditor;