import SettingsPageButton from '@/components/SettingsPageButton';
import ZenithalStoreButton from '@/components/ZenithalStoreButton';
import colors from "@/constants/colors";
import { Stack } from "expo-router";
import { Dimensions, Image } from "react-native";

export default function RootLayout() {
  //Logo responsive for different screen sizes.
  const { width: screenWidth } = Dimensions.get('window'); 
  const logoSize = screenWidth * 0.17; // 17% of screen width

  return (
    <Stack>
      <Stack.Screen name="(tabs)"
      
      //Header options
      //Left: Button for account page
      //Right: Button for settings page
      //Centre: Image of logo
      options={{ 
        headerLeft:()=>(<SettingsPageButton/>),
        headerTitle: () => (
            <Image
              source={require('@/assets/images/logoZenithal.png')}
              style={{width: logoSize, height: logoSize, resizeMode: 'contain', marginTop:-10 }}
            />
          ),
        headerRight:()=>(<ZenithalStoreButton/>),
        headerStyle: {backgroundColor: colors.background},
        headerShadowVisible: false,
      }} />
    </Stack>
  );
}
