
import AnimatedLogo from '@/components/AnimatedLogo';
import colors from '@/constants/colors';
import { Stack, router } from 'expo-router';
import React, { useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { SlideInRight, SlideOutLeft } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
const { width: screenWidth } = Dimensions.get('window');
const bildeSize = screenWidth * 1.2;
const bildeMargin = screenWidth * 0.1;

const onboardingSteps = [
  {
    image: null,
    title: 'Welcome to ZENITHAL',
    description: '',
  },
  {
    image: require('@/assets/images/telefon.png'),
    title: 'Side 2',
    description: 'Teksten skal være like lang som side 3',
  },
  {
    image: require('@/assets/images/telefon.png'),
    title: 'Side 3',
    description: 'Learn by building 24 projects with React Native and Expo to be better',
  },
  {
    image: require('@/assets/images/telefon.png'),
    title: 'Side 4',
    description: 'Teksten skal være like lang som side 3',
  },
  {
    image: require('@/assets/images/telefon.png'),
    title: 'Side 5',
    description: 'Teksten skal være like lang som side 3',
  },
  {
    image: null,
    title: 'A new lifestyle awaits',
    description: '',
  },
];
export default function OnboardingScreen() {
  const [screenIndex, setScreenIndex] = useState(0);
  const data = onboardingSteps[screenIndex];
  const onContinue = () => {
    const isLast = screenIndex === onboardingSteps.length - 1;
    if (isLast) {
      endOnboarding();
    } else {
      setScreenIndex(screenIndex + 1);
    }
  };
  const onBack = () => {
    const isFirst = screenIndex === 0;
    if (isFirst) {
      endOnboarding();
    } else {
      setScreenIndex(screenIndex - 1);
    }
  };
  const endOnboarding = () => {
    setScreenIndex(0);
    router.back();
  };
  return (
    <SafeAreaView style={styles.page}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Stegindikator (første og siste skal ikke ha) */}
      {screenIndex !== 0 && screenIndex !== onboardingSteps.length - 1 &&(
        <View style={styles.stepIndicatorContainer}>
          {onboardingSteps.map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.stepIndicator,
                { backgroundColor: idx === screenIndex ? colors.zenithalGold : colors.zenithalGray },
              ]}
            />
          ))}
        </View>
      )}

      <View style={styles.pageContent} key={screenIndex}>
        {screenIndex === 0 || screenIndex === onboardingSteps.length - 1 ? (
          <AnimatedLogo /> // Første og siste side
        ) : (
          <Animated.View entering={SlideInRight.delay(100)} exiting={SlideOutLeft}>
            <Image source={data.image} style={styles.image} resizeMode="contain" />
          </Animated.View>
        )}

        <View style={styles.footer}>
          <Animated.Text
            entering={SlideInRight.delay(200)}
            exiting={SlideOutLeft}
            //Første og siste har 50, alle andre 30
            style={[styles.title,
            { fontSize: screenIndex === 0 || screenIndex === onboardingSteps.length - 1 ? 50 : 30 },
            ]}
          >
            {data.title}
          </Animated.Text>

          <Animated.Text
            entering={SlideInRight.delay(300)}
            exiting={SlideOutLeft}
            style={styles.description}
          >
            {data.description}
          </Animated.Text>

          <View style={styles.buttonsRow}>
            {screenIndex !== 0 && ( //Første skal ikke ha back-knapp
              <Pressable onPress={onBack}>
                <Text style={styles.buttonText}>Back</Text>
              </Pressable>
            )}
            <Pressable onPress={onContinue} style={styles.button}>
              <Text style={styles.buttonText}>
                {screenIndex === 0 //Første side
                  ? 'Your journey begins!'
                  : screenIndex === onboardingSteps.length - 1 //Andre side
                    ? "Let's begin!"
                    : 'Continue'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  page: {
    justifyContent: 'center',
    flex: 1,
    backgroundColor: colors.background,
  },
  pageContent: {
    padding: 20,
    flex: 1,
  },
  image: {
    alignSelf: 'center',
    margin: bildeMargin,
    width: bildeSize,
    height: bildeSize,
  },
  title: {
    color: '#FDFDFD',
    fontSize: 50,
    fontFamily: 'InterBlack',
    letterSpacing: 1.3,
    marginVertical: 10,
    textAlign: 'left',
    fontWeight: 500,
  },
  description: {
    color: colors.zenithalGray,
    fontSize: 20,
    fontFamily: 'Inter',
    lineHeight: 28,
    textAlign: 'left',
    fontWeight: '600',
  },
  footer: {
    marginTop: 'auto',
  },
  buttonsRow: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 25,
  },
  button: {
    backgroundColor: colors.background,
    borderRadius: 40,
    borderWidth: 0.8,
    borderColor: colors.zenithalGold,
    alignItems: 'center',
    flex: 1,
  },
  buttonText: {
    color: '#FDFDFD',
    fontFamily: 'InterSemi',
    fontSize: 16,
    padding: 15,
    paddingHorizontal: 25,
  },
  stepIndicatorContainer: {
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 15,
  },
  stepIndicator: {
    flex: 1,
    height: 3,
    backgroundColor: colors.zenithalGray,
    borderRadius: 10,
  },
});
