// app/_layout.tsx
import SettingsPageButton from '@/components/SettingsPageButton';
import ZenithalStoreButton from '@/components/ZenithalStoreButton';
import colors from "@/constants/colors";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, View } from 'react-native';

export default function RootLayout() {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const status = await AsyncStorage.getItem('hasCompletedOnboarding');
        if (status === 'true') {
          setHasCompletedOnboarding(true);
        } else {
          setHasCompletedOnboarding(false);
        }
      } catch (error) {
        console.error('Failed to read onboarding status:', error);
      } finally {
        setIsLoading(false);
      }
    };
    checkOnboarding();
  }, []);

  if (isLoading) {
    // mens vi venter – vis loading-indikator (kan være blank eller spinner)
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Logo størrelse for header (dersom vi viser app-delen)
  const { width: screenWidth } = Dimensions.get('window');
  const logoSize = screenWidth * 0.17;

  return (
    <Stack>
      {hasCompletedOnboarding ? (
        // vis hoveddelen av appen (tabs eller lignende)
        <Stack.Screen
          name="(tabs)"
          options={{
            headerLeft: () => <SettingsPageButton />,
            headerTitle: () => (
              <Image
                source={require('@/assets/images/logoZenithal.png')}
                style={{ width: logoSize, height: logoSize, resizeMode: 'contain', marginTop: -10 }}
              />
            ),
            headerRight: () => <ZenithalStoreButton />,
            headerStyle: { backgroundColor: colors.background },
            headerShadowVisible: false,
          }}
        />
      ) : (
        // vis onboarding først
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      )}
    </Stack>
  );
}
