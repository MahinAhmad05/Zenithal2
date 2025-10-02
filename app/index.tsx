//Appen starter → app/index.tsx kjører først
//Denne sjekker om onboarding er completed, hvis true: redirect til (tabs). Ellers, onboarding først.
import colors from '@/constants/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function Index() {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean | null>(null);

  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const status = await AsyncStorage.getItem('hasCompletedOnboarding');
        setHasCompletedOnboarding(status === 'true'); 
      } catch (error) {
        console.error('Failed to read onboarding status:', error);
        setHasCompletedOnboarding(false);
      }
    };
    checkOnboarding();
  }, []);

  // Loading state
  if (hasCompletedOnboarding === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.zenithalGold} />
      </View>
    );
  }

  // Redirect basert på onboarding status
  if (hasCompletedOnboarding) {
    return <Redirect href="/(tabs)" />;
  } else {
    return <Redirect href="/onboarding" />;
  }
}