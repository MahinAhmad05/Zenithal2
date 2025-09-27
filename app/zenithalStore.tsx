// Zenithal-store

import colors from "@/constants/colors";
import { HeaderBackButton } from '@react-navigation/elements';
import { useNavigation } from 'expo-router';
import { useEffect } from 'react';
import { Dimensions, Image, StyleSheet, View } from "react-native";
import { WebView } from 'react-native-webview';

export default function zenithalStore() {
  const navigation = useNavigation();
  const { width: screenWidth } = Dimensions.get('window'); //Responsive images
  const backButtonSize = screenWidth * 0.075; // BackButton top left 7.5% of screen width

  useEffect(() => {
    //Header in Zenithal-Store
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
  }, [navigation]);

  return (
    <View style={styles.container}>
      <WebView 
        source={{ uri: 'https://www.nike.com' }} 
        style={styles.webview} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
});