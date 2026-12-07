//Component for each single button in bottom navigation.
/**
 * Description:
 *  Shows one icon(see icons.tsx) and text(label)
 *  Handles animation when button pressed(focused)- label opacity=0, icon animation.
 */

import React, { useEffect } from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { icons } from '../assets/icons';

//Describes which props (properties) the component will have. 
type TabBarButtonProps = {
  isFocused: boolean;
  label: string | React.ReactNode | ((props: any) => React.ReactNode);
  routeName: keyof typeof icons;
  color: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

//The component (TabBarButton) which uses TabBarButtonProps defined above.
const TabBarButton: React.FC<TabBarButtonProps> = ({
  isFocused,
  label,
  routeName,
  color,
  onPress,
  style,
}) => { 
  //Create animationvalue (scale) starting at 0
  const scale = useSharedValue(0);

  /**
   * If the button is active (isFocused), scale.value = 1, else 0.
   * The transition is done with a “spring animation.”*/
  useEffect(() => {
    scale.value = withSpring(isFocused ? 1 : 0, { duration: 250 });
  }, [isFocused, scale]);

  /*** Animated style for icon:
   * When scale 0 → 1 (pressed):
   * scaleValue 1 → 1.3 (larger icon).
   * top 0 → 8 (icon pushed from top).*/
  const animatedIconStyle = useAnimatedStyle(() => {
    const scaleValue = interpolate(scale.value, [0, 1], [1, 1.3]);
    const top = interpolate(scale.value, [0, 1], [0, 8]);
    return {
      transform: [{ scale: scaleValue }],
      top,
    };
  });

  /*** Animated style for text:
   * When icon active (scale = 1): text transparent (opacity = 0). 
   * When icon not active (scale = 0): text visible (opacity = 1).*/
  const animatedTextStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scale.value, [0, 1], [1, 0]);
    return { opacity };
  });

  //Function to show label based on if function or string.
  const renderLabel = () => {
    if (typeof label === 'function') {
      return label({ focused: isFocused, color, position: 'bottom', children: '' });
    }
    if (typeof label === 'string') {
      return <Animated.Text style={[{ color, fontSize: 11 }, animatedTextStyle]}>{label}</Animated.Text>;
    }
    return label;
  };

  /*** Component return value:
   * A pressable button that runs onPress, style defined below.
   * Inside the button: Icon (with animated style), Text (displayed below)*/
  return (
    <Pressable style={[styles.container, style]} onPress={onPress}>
      <Animated.View style={animatedIconStyle}>{icons[routeName]({ color })}</Animated.View>
      {renderLabel()}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
});

export default TabBarButton;