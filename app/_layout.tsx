import SettingsPageButton from '@/components/SettingsPageButton';
import ZenithalStoreButton from '@/components/ZenithalStoreButton';
import colors from "@/constants/colors";
import { Stack } from 'expo-router';
import { Dimensions, Image } from 'react-native';

export default function RootLayout() {
  const { width: screenWidth } = Dimensions.get('window');
  const logoSize = screenWidth * 0.17;
  
  return (
    <Stack screenOptions={{ animation: 'fade' }}>
      <Stack.Screen 
        name="index"
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="onboarding" 
        options={{ headerShown: false }} 
      />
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
    </Stack>
  );
}