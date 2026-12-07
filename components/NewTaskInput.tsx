import colors from "@/constants/colors";
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

// Task without folderId, used for input (folderId is added in TodoScreen)
type TaskInput = {
    id: string;
    title: string;
    isFinished: boolean;
};

type NewTaskInputProps = {
    onAdd: (newTask: TaskInput) => void;
    onCancel?: () => void;
};

const NewTaskInput = ({ onAdd, onCancel }: NewTaskInputProps) => {
    const [newTask, setNewTask] = useState('');

    const handleAdd = () => {
        if (!newTask.trim()) {
            return;
        }
        // Sends only id, title and isFinished. folderId is added in TodoScreen
        onAdd({ id: '', title: newTask, isFinished: false });
        setNewTask('');
    };

    return (
        <View>
            <View style={styles.taskContainer}>
                <TextInput
                    value={newTask}
                    onChangeText={setNewTask}
                    style={styles.input}
                    placeholder="Task title"
                    placeholderTextColor={colors.zenithalGray}
                    autoFocus
                    onSubmitEditing={handleAdd}
                    returnKeyType="done"
                />
            </View>
            {/*Action button for modal*/}
            <View style={styles.addButtonContainer}>
                <Pressable
                    onPress={handleAdd}
                >
                    <MaterialCommunityIcons
                        name="arrow-up-circle"
                        size={38}
                        color='white'
                    />
                </Pressable>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    taskContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
        paddingBottom: 20,
    },
    input: {
        color: 'white',
        fontSize: 18,
        flex: 1,
    },
    addButtonContainer: {
        alignItems: 'flex-end'
    },
});

export default NewTaskInput;