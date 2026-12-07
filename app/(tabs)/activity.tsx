import ComingSoon from '@/components/ComingSoon';
import colors from '@/constants/colors';
import { STORAGE_KEYS } from '@/constants/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

export default function ActivityScreen() {
  const router = useRouter();

  // Developer tool: resets the onboarding flag so the app can be tested as a new user.
  // Only shown in development builds (__DEV__), never in a release build.
  const restartOnboarding = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.ONBOARDING_COMPLETED);
    } catch (error) {
      console.error('Failed to reset onboarding status:', error);
    }
    router.replace('/onboarding');
  };

  return (
    <ComingSoon
      title="Activity"
      icon="barbell-sharp"
      description="Track your training and daily activity to stay consistent."
    >
      {__DEV__ && (
        <Pressable onPress={restartOnboarding} style={styles.devButton}>
          <Text style={styles.devButtonText}>Dev: restart onboarding</Text>
        </Pressable>
      )}
    </ComingSoon>
  );
}

const styles = StyleSheet.create({
  devButton: {
    marginTop: 40,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: colors.charcoal,
  },
  devButtonText: {
    color: colors.zenithalGray,
    fontSize: 14,
  },
});
