import AnimatedLogo from '@/components/AnimatedLogo';
import colors from '@/constants/colors';
import { FontAwesome5 } from '@expo/vector-icons';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    View
} from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInRight, SlideOutLeft } from 'react-native-reanimated';


const onboardingSteps = [
  {
    icon: '',
    title: 'Welcome to ZENITHAL',
    description: '',
  },
  {
    icon: 'snowflake',
    title: 'Side 2',
    description: 'Daily React Native tutorials during December',
  },
  {
    icon: 'people-arrows',
    title: 'Side 3',
    description: 'Learn by building 24 projects with React Native and Expo',
  },
  {
    icon: 'book-reader',
    title: 'Side 4',
    description:
      'Contribute to the fundraiser "Education for Children" to help Save the Children in their effort of providing education to every child',
  },
    {
    icon: 'snowflake',
    title: 'Side 5',
    description: 'Daily React Native tutorials during December',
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
      <StatusBar style="light" />

      {/* Stegindikator */}
      {screenIndex !== 0 && ( //First page should not have step-indicator bar.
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
        <Animated.View entering={FadeIn} exiting={FadeOut}>
          {screenIndex === 0 ? (
            <AnimatedLogo/> //Animated logo over text
          ) : (
            <FontAwesome5
              name={data.icon}
              size={150}
              color={colors.zenithalGold}
              style={styles.image}
            />
          )}
        </Animated.View>

        <View style={styles.footer}>
          <Animated.Text entering={SlideInRight.delay(50)} exiting={SlideOutLeft} style={styles.title}>
            {data.title}
          </Animated.Text>
          <Animated.Text
            entering={SlideInRight.delay(150)}
            exiting={SlideOutLeft}
            style={styles.description}
          >
            {data.description}
          </Animated.Text>

        <View style={styles.buttonsRow}>
            {screenIndex !== 0 && ( //First page should have no back-button.
            <Pressable onPress={onBack}>
              <Text style={styles.buttonText}>Back</Text>
            </Pressable>
            )}

            <Pressable onPress={onContinue} style={styles.button}>
              <Text style={styles.buttonText}> {/*If first page: LetsGetStarted, else: continue*/}
                {screenIndex === 0 ? "Your journey begins!" : "Continue"} 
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
    margin: 20,
    marginTop: 70,
  },
  title: {
    color: '#FDFDFD',
    fontSize: 50,
    fontFamily: 'InterBlack',
    letterSpacing: 1.3,
    marginVertical: 10,
  },
  description: {
    color: 'gray',
    fontSize: 20,
    fontFamily: 'Inter',
    lineHeight: 28,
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
