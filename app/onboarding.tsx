import AnimatedLogo from '@/components/AnimatedLogo';
import colors from '@/constants/colors';
import { STORAGE_KEYS } from '@/constants/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, router } from 'expo-router';
import React, { useState } from 'react';
import { Dimensions, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInRight, SlideOutLeft } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: screenWidth } = Dimensions.get('window');
const imageSize = screenWidth * 1.2;
const imageMargin = screenWidth * 0.1;

const onboardingSteps = [
  { image: null, title: 'Welcome to ZENITHAL', description: '' },
  { image: require('@/assets/images/telefon.png'), title: 'Tasks', description: 'Plan your day with tasks and folders, and tick them off as you go.' },
  { image: require('@/assets/images/telefon.png'), title: 'Learn', description: 'Build new skills with short lessons and goals you can follow over time.' },
  { image: require('@/assets/images/telefon.png'), title: 'Notes', description: 'Keep your ideas and notes in one place, organized the way you like.' },
  { image: require('@/assets/images/telefon.png'), title: 'Activity', description: 'Track your training and daily activity to stay consistent every week.' },
  { image: null, title: 'A new lifestyle awaits', description: '' },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [screenIndex, setScreenIndex] = useState<number>(0);
  const data = onboardingSteps[screenIndex];

  const onContinue = () => {
    if (screenIndex === onboardingSteps.length - 1) {
      endOnboarding();
    } else {
      setScreenIndex(screenIndex + 1);
    }
  };

  const onBack = () => {
    if (screenIndex === 0) {
      endOnboarding();
    } else {
      setScreenIndex(screenIndex - 1);
    }
  };

  const endOnboarding = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETED, 'true');
    } catch (error) {
      console.error('Error saving onboarding status:', error);
    }
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.page}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Step indicator */}
      {screenIndex !== 0 && screenIndex !== onboardingSteps.length - 1 && (
        <View style={[styles.stepIndicatorContainer, { marginTop: insets.top + 10 }]}>
          {onboardingSteps.map((_, idx) => (
            <View
              key={idx}
              style={[styles.stepIndicator,
                { backgroundColor: idx === screenIndex ? colors.zenithalGold : colors.charcoal },
              ]}
            />
          ))}
        </View>
      )}

      {/* Main content */}
      <View style={styles.pageContent}>
        {screenIndex === 0 || screenIndex === onboardingSteps.length - 1 ? (
          <AnimatedLogo key={`logo-${screenIndex}`} />
        ) : (
          <Animated.View
            key={`image-${screenIndex}`}
            entering={SlideInRight.delay(100)}
            exiting={SlideOutLeft}
            style={{ alignItems: 'center' }}
          >
            <Image source={data.image!} style={styles.image} resizeMode="contain" />
          </Animated.View>
        )}
      </View>

      {/* Footer with text */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <Animated.Text
          key={`title-${screenIndex}`}
          entering={SlideInRight.delay(200)}
          exiting={SlideOutLeft}
          style={[
            styles.title,
            { fontSize: screenIndex === 0 || screenIndex === onboardingSteps.length - 1 ? 50 : 30 },
          ]}
        >
          {data.title}
        </Animated.Text>

        <Animated.Text
          key={`desc-${screenIndex}`}
          entering={SlideInRight.delay(300)}
          exiting={SlideOutLeft}
          style={styles.description}
        >
          {data.description}
        </Animated.Text>

        <View style={styles.buttonsRow}>
          {screenIndex !== 0 && (
            <Pressable onPress={onBack}>
              <Text style={styles.buttonText}>Back</Text>
            </Pressable>
          )}
          <Pressable onPress={onContinue} style={styles.button}>
            <Text style={styles.buttonText}>
              {screenIndex === 0
                ? 'Your journey begins!'
                : screenIndex === onboardingSteps.length - 1
                ? "Let's begin!"
                : 'Continue'}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  pageContent: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  image: {
    width: imageSize,
    height: imageSize,
    margin: imageMargin,
  },
  title: {
    color: '#FDFDFD',
    letterSpacing: 1.3,
    marginVertical: 10,
    textAlign: 'left',
    fontWeight: '900',
  },
  description: {
    color: colors.zenithalGray,
    fontSize: 20,
    lineHeight: 28,
    textAlign: 'left',
    fontWeight: '600',
  },
  footer: {
    padding: 20,
  },
  buttonsRow: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 25,
  },
  button: {
    backgroundColor: colors.charcoal,
    borderRadius: 40,
    borderWidth: 0.8,
    borderColor: colors.zenithalGold,
    alignItems: 'center',
    flex: 1,
  },
  buttonText: {
    color: '#FDFDFD',
    fontSize: 16,
    fontWeight: '600',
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
    borderRadius: 10,
  },
});
