import { Task } from '@/app/(tabs)/todo';
import colors from "@/constants/colors";
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';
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
      style={[
        {
          backgroundColor: 'crimson',
          alignItems: 'center',
          flexDirection: 'row',
          paddingHorizontal: 10,
        },
        animatedStyles,
      ]}
    >
      <MaterialCommunityIcons
        onPress={onDelete}
        name="delete"
        size={20}
        color="white"
      />
    </Animated.View>
  );
};

type TaskListItem = {
  task: Task;
  onItemPressed: () => void;
  onDelete: () => void;
};

const TaskListItem = ({ task, onItemPressed, onDelete }: TaskListItem) => {
  return (
    <Swipeable
      renderRightActions={(_, dragX) => (
        <RightActions dragX={dragX} onDelete={onDelete} />
      )}
    >
      <Pressable onPress={onItemPressed} style={styles.taskContainer}>
        <MaterialCommunityIcons
          name={
            task.isFinished
              ? 'checkbox-marked-circle-outline'
              : 'checkbox-blank-circle-outline'
          }
          size={24}
          color={task.isFinished ? colors.zenithalGray : 'white'}
        />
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
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  taskContainer: {
    padding: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  taskTitle: {
    fontSize: 15,
    flex: 1,
  },
});

export default TaskListItem;