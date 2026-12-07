import React, { useEffect } from 'react';
import { Dimensions, Image } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

const { width: screenWidth } = Dimensions.get('window');
const logoSize = screenWidth * 0.65;

type LogoAnimatedProps = {
  startPosition?: { top: number; left: number };
  endPosition?: { top: number; left: number };
  duration?: number;
};

const LogoAnimated: React.FC<LogoAnimatedProps> = ({
  startPosition = { top: 150, left: 20 },
  endPosition = { top: 80, left: 55 },
  duration = 850,
}) => {
  const opacity = useSharedValue(0);
  const top = useSharedValue(startPosition.top);
  const left = useSharedValue(startPosition.left);

  useEffect(() => {
    opacity.value = withTiming(1, { duration });
    top.value = withTiming(endPosition.top, { duration });
    left.value = withTiming(endPosition.left, { duration });
  }, [duration, endPosition.top, endPosition.left, opacity, top, left]);

  const animatedStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: top.value,
    left: left.value,
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Image
        source={require('@/assets/images/logoZenithal.png')}
        style={{
          width: logoSize,
          height: logoSize,
          resizeMode: 'contain',
        }}
      />
    </Animated.View>
  );
};

export default LogoAnimated;
