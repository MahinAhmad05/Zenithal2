import NewTaskInput from '@/components/NewTaskInput';
import TaskListItem from '@/components/TaskListItem';
import colors from "@/constants/colors";
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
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
import Reanimated, { CurvedTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

export type Task = {
  id: string;  // <- LAGT TIL: Unik identifier
  title: string;
  isFinished: boolean;
};

const dummyTasks: Task[] = [
  {
    id: '1',  // <- LAGT TIL
    title: 'ToDo 1',
    isFinished: true,
  },
  {
    id: '2',  // <- LAGT TIL
    title: 'ToDo 2',
    isFinished: false,
  },
  {
    id: '3',  // <- LAGT TIL
    title: 'ToDo 3',
    isFinished: false,
  },
  {
    id: '4',  // <- LAGT TIL
    title: 'ToDo 4',
    isFinished: false,
  },
  {
    id: '5',  // <- LAGT TIL
    title: 'ToDo 5',
    isFinished: false,
  },
];

const TodoScreen = () => {
  const [tasks, setTasks] = useState<Task[]>(dummyTasks);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [tab, setTab] = useState<'All' | 'Todo' | 'Finished'>('All');
  const [isAddingTask, setIsAddingTask] = useState(false);

  const filteredTasks = tasks
    .filter((task) => {
      if (task.isFinished && tab === 'Todo') {
        return false;
      }
      if (!task.isFinished && tab === 'Finished') {
        return false;
      }

      if (!searchQuery) {
        return true;
      }

      return task.title
        .toLowerCase()
        .trim()
        .includes(searchQuery.toLowerCase().trim());
    })
    .sort((a, b) => {
      // LAGT TIL: Sorter slik at isFinished tasks kommer sist
      if (a.isFinished === b.isFinished) {
        return 0; // Behold original rekkefølge hvis begge har samme status
      }
      return a.isFinished ? 1 : -1; // isFinished går til bunnen
    });


  // ENDRET: Bruker id i stedet for title
  const onItemPressed = (taskId: string) => {
    setTasks((currentTasks) => {
      const updatedTasks = [...currentTasks];
      const taskIndex = updatedTasks.findIndex(t => t.id === taskId);
      if (taskIndex !== -1) {
        updatedTasks[taskIndex].isFinished = !updatedTasks[taskIndex].isFinished;
      }
      return updatedTasks;
    });
  };

  const deleteTask = (taskId: string) => {
    setTasks((currentTasks) => {
      return currentTasks.filter(t => t.id !== taskId);
    });
  };

  const editTask = (taskId: string, newTitle: string) => {
    setTasks((currentTasks) => {
      const updatedTasks = [...currentTasks];
      const taskIndex = updatedTasks.findIndex(t => t.id === taskId);
      if (taskIndex !== -1) {
        updatedTasks[taskIndex].title = newTitle;
      }
      return updatedTasks;
    });
  };

  const handleAddTask = (newTask: Task) => {
    // ENDRET: Generer unik id når task legges til
    const taskWithId = {
      ...newTask,
      id: Date.now().toString() + Math.random().toString(36),  // Enkel unik id generator
    };
    setTasks((currentTasks) => [...currentTasks, taskWithId]);
    setIsAddingTask(false);
  };


  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.page}
    >
      <SafeAreaView
        edges={['bottom']}
        style={{ flex: 1 }}
      >

        {/*Søke-boks*/}
        <View style={styles.searchContainer}>
          {isSearchVisible ? (
            <View style={styles.searchInputContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search in todos..."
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
          ) : (
            <MaterialCommunityIcons
              name="magnify"
              size={28}
              color={colors.zenithalGray}
              onPress={() => setIsSearchVisible(true)}
              style={styles.searchIcon}
            />
          )}
        </View>

        {/*Meny over Todos*/}
        <View style={styles.tabContainer}>
          <Pressable
            style={({ pressed }) => [styles.tabButton, pressed && styles.tabButtonPressed]}
            onPress={() => setTab('All')}
          >
            <Text style={styles.tabButtonText}>All</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.tabButton, pressed && styles.tabButtonPressed]}
            onPress={() => setTab('Todo')}
          >
            <Text style={styles.tabButtonText}>ToDo</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.tabButton, pressed && styles.tabButtonPressed]}
            onPress={() => setTab('Finished')}
          >
            <Text style={styles.tabButtonText}>Done</Text>
          </Pressable>
        </View>

        {/*Lista av ToDos*/}
        <FlatList
          data={filteredTasks}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, padding: 15, paddingBottom: 60 }}
          keyExtractor={(item) => item.id}  // <- ENDRET: Bruker id i stedet for title
          renderItem={({ item }) => (
            <Reanimated.View layout={CurvedTransition}>
              <TaskListItem
                task={item}
                onItemPressed={() => onItemPressed(item.id)}  // <- ENDRET: Sender id
                onDelete={() => deleteTask(item.id)}  // <- ENDRET: Sender id
                onEdit={(newTitle) => editTask(item.id, newTitle)}  // <- ENDRET: Sender id
              />
            </Reanimated.View>
          )}
        />

        {/*Knapp for legge til ny ToDo*/}
        <Pressable
          style={styles.addButton}
          onPress={() => setIsAddingTask(true)}
        >
          <MaterialCommunityIcons
            name="plus-circle"
            size={60}
            color='white'
          />
        </Pressable>

        {/*Legge til ny ToDo: boks over tastaturet*/}
        <Modal
          visible={isAddingTask}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setIsAddingTask(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setIsAddingTask(false)}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.modalKeyboardAvoid}
            >
              <Pressable onPress={(e) => e.stopPropagation()}>
                <View style={styles.modalContent}>
                  <NewTaskInput
                    onAdd={handleAddTask}
                    onCancel={() => setIsAddingTask(false)}
                  />
                </View>
              </Pressable>
            </KeyboardAvoidingView>
          </Pressable>
        </Modal>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.background,
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: 10,
    paddingTop: 20,
    alignItems: 'flex-end',
  },
  searchIcon: {
    padding: 5,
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
    color: colors.zenithalGray
  },
  tabContainer: {
    flexDirection: 'row',
    marginTop: 10,
    marginBottom: 20,
    justifyContent: 'space-around',
  },
  tabButton: {
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.zenithalGold,
    borderRadius: 10,
    backgroundColor: colors.charcoal,
  },
  tabButtonPressed: {
    opacity: 0.5,
  },
  tabButtonText: {
    fontSize: 17,
    color: 'white',
    fontWeight: '600',
  },
  addButton: {
    position: 'absolute',
    bottom: 100,
    right: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', //Screen visible behind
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
});

export default TodoScreen;