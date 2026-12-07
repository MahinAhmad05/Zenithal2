// Zenithal store (planned). Opened from the store button in the header.

import ComingSoon from '@/components/ComingSoon';
import colors from "@/constants/colors";
import { HeaderBackButton } from '@react-navigation/elements';
import { useNavigation } from 'expo-router';
import { useEffect } from 'react';
import { Dimensions, Image } from "react-native";

export default function ZenithalStore() {
  const navigation = useNavigation();
  const { width: screenWidth } = Dimensions.get('window'); //Responsive images
  const backButtonSize = screenWidth * 0.075; // BackButton top left 7.5% of screen width

  useEffect(() => {
    // Header on the store page
    navigation.setOptions({
      headerTitle: () => (''),
      headerBackTitle: '',
      headerStyle: { backgroundColor: colors.background },
      headerShadowVisible: false,
      //Image for back-button
      headerLeft: (props: any) => (
        <HeaderBackButton
          {...props}
          backImage={() => (
            <Image
              source={require('@/assets/images/headerBack.png')}
              style={{ width: backButtonSize, height: backButtonSize }}
              resizeMode="contain"
            />
          )}
          onPress={() => navigation.goBack()}
        />
      ),
    });
  }, [navigation, backButtonSize]);

  return (
    <ComingSoon
      title="Zenithal Store"
      icon="bag-handle-outline"
      description="The Zenithal store is on its way."
    />
  );
}