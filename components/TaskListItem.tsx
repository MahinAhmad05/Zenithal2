import { Task } from '@/app/(tabs)/todo';
import colors from "@/constants/colors";
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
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

type TaskListItem = {
    task: Task;
    onItemPressed: () => void;
    onDelete: () => void;
    onEdit: (newTitle: string) => void;
};

const TaskListItem = ({ task, onItemPressed, onDelete, onEdit }: TaskListItem) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(task.title);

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
            renderRightActions={(_, dragX) => (
                <RightActions dragX={dragX} onDelete={onDelete} />
            )}
        >
            <Pressable style={styles.taskContainer}>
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
                    <Pressable onPress={() => setIsEditing(true)} style={styles.textWrapper}>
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
};

const styles = StyleSheet.create({
    taskContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 10,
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