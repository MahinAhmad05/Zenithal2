import { Note } from '@/app/(tabs)/notes';
import colors from '@/constants/colors';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
    SharedValue,
    useAnimatedStyle,
} from 'react-native-reanimated';

const RightActions = ({
    dragX,
    onDelete,
}: {
    dragX: SharedValue<number>;
    onDelete: () => void;
}) => {
    const animatedStyles = useAnimatedStyle(() => {
        const translateX = Math.max(dragX.value + 40, 0);
        return {
            transform: [{ translateX }],
            opacity: dragX.value < -10 ? 1 : 0,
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
                        paddingHorizontal: 20,
                        paddingVertical: 10,
                    },
                    animatedStyles,
                ]}
            >
                <MaterialCommunityIcons
                    name="delete"
                    size={26}
                    color="white"
                />
            </Animated.View>
        </Pressable>
    );
};

type NoteItemProps = {
    note: Note;
    onPress: () => void;
    onDelete: () => void;
    onSwipeableOpen?: () => void;
    onSwipeableClose?: () => void;
};

export type NoteItemRef = {
    closeSwipeable: () => void;
};

const NoteItem = forwardRef<NoteItemRef, NoteItemProps>(
    ({ note, onPress, onDelete, onSwipeableOpen, onSwipeableClose }, ref) => {
        const swipeableRef = useRef<any>(null);

        useImperativeHandle(ref, () => ({
            closeSwipeable: () => {
                if (swipeableRef.current?.close) {
                    swipeableRef.current.close();
                }
                if (swipeableRef.current?.reset) {
                    swipeableRef.current.reset();
                }
                onSwipeableClose?.();
            },
        }));

        const displayTitle = note.title.trim() || 'Untitled';

        return (
            <Swipeable
                ref={swipeableRef}
                onSwipeableWillOpen={() => onSwipeableOpen?.()}
                onSwipeableClose={() => onSwipeableClose?.()}
                overshootRight={false}
                overshootLeft={false}
                friction={2}
                renderRightActions={(_, dragX) => (
                    <RightActions dragX={dragX} onDelete={onDelete} />
                )}
            >
                <Pressable
                    style={styles.noteContainer}
                    onPress={onPress}
                    onStartShouldSetResponder={() => true}
                    onTouchEnd={(e) => e.stopPropagation()}
                >
                    <View style={styles.textWrapper}>
                        <Text style={styles.noteTitle}>
                            {displayTitle}
                        </Text>
                    </View>
                </Pressable>
            </Swipeable>
        );
    }
);

NoteItem.displayName = 'NoteItem';

const styles = StyleSheet.create({
    noteContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingBottom: 20,
        borderTopWidth: 1,
        borderTopColor: colors.zenithalGray
    },
    textWrapper: {
        flex: 1,
        justifyContent: 'center',
        minHeight: 27,
    },
    noteTitle: {
        fontSize: 18,
        color: 'white',
    },
});

export default NoteItem;