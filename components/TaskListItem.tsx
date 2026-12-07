import { Task } from '@/app/(tabs)/todo';
import colors from "@/constants/colors";
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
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
        <Pressable
            onPress={onDelete}
        >
            <Animated.View
                style={[{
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

type TaskListItemProps = {
    task: Task;
    onItemPressed: () => void;
    onDelete: () => void;
    onEdit: (newTitle: string) => void;
    onSwipeableOpen?: () => void;
    onSwipeableClose?: () => void;
    onEditStart?: () => void;
};

export type TaskListItemRef = {
    closeSwipeable: () => void;
};

const TaskListItem = forwardRef<TaskListItemRef, TaskListItemProps>(
    ({ task, onItemPressed, onDelete, onEdit, onSwipeableOpen, onSwipeableClose, onEditStart }, ref) => {
        const [isEditing, setIsEditing] = useState(false);
        const [editText, setEditText] = useState(task.title);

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

        const handleEditComplete = () => {
            if (editText.trim()) {
                onEdit(editText.trim());
            } else {
                setEditText(task.title);
            }
            setIsEditing(false);
        };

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
                    style={styles.taskContainer}
                    onStartShouldSetResponder={() => true}
                    onTouchEnd={(e) => e.stopPropagation()}
                >
                    <Pressable onPress={onItemPressed}>
                        <MaterialCommunityIcons
                            name={
                                task.isFinished
                                    ? 'circle-slice-8'
                                    : 'checkbox-blank-circle-outline'
                            }
                            size={27}
                            color='white'
                        />
                    </Pressable>
                    {isEditing ? (
                        <View style={styles.textWrapper}>
                            <TextInput
                                style={styles.taskInput}
                                value={editText}
                                onChangeText={setEditText}
                                onBlur={handleEditComplete}
                                onSubmitEditing={handleEditComplete}
                                autoFocus
                            />
                        </View>
                    ) : (
                        <Pressable
                            onPress={() => {
                                onEditStart?.();
                                setIsEditing(true);
                            }}
                            style={styles.textWrapper}
                        >
                            <Text
                                style={[
                                    styles.taskTitle,
                                    {
                                        textDecorationLine: task.isFinished ? 'line-through' : 'none',
                                        color: task.isFinished ? colors.zenithalGray : 'white',
                                    },
                                ]}
                            >
                                {task.title}
                            </Text>
                        </Pressable>
                    )}
                </Pressable>
            </Swipeable>
        );
    }
);

TaskListItem.displayName = 'TaskListItem';

const styles = StyleSheet.create({
    taskContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingBottom: 20,
    },
    textWrapper: {
        flex: 1,
        justifyContent: 'center',
        minHeight: 27,
    },
    taskTitle: {
        fontSize: 17,
    },
    taskInput: {
        fontSize: 17,
        color: 'white',
        borderBottomWidth: 1,
        borderBottomColor: colors.charcoal,
        padding: 0,
    },
});

export default TaskListItem;