//Component for whole bottom navigation, see (tabs) -> _layout.tsx.
/**
 * Description:
 *  Goes through every page that will be in the menu.
 *  For each page: Gets info(Title, Name, Icon), checks if focused, makes TabBarButton
 */

import colors from "@/constants/colors";
import { BottomTabBarProps, } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import TabBarButton from './TabBarButton';

/**Creates functional component called TabBar. takes 3 props:
 * state: existing tabs and if active.
 * descriptors: details (title, icons etc) about each tab
 * navigation: Functions for navigating, sending events, etc.*/
const TabBar: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
    const focusedColor = colors.zenithalGold;
    const notFocusedColor = colors.zenithalGray;

    /*** returns view of the whole tabbar, style defined below
     * goes through each page (state.routes.map).
     * gets information: title, icon etc.. (descriptors[route.key])
     * Decide what appears under the icon (label):
     * Excludes pages (_sitemap', '+not-found)
     * isFocused (boolean) checks if page active
     * onPress: when button pressed. Sends a “tabPress” event. If button not already selected, navigate to correct page.
     * returns tabBarButton with correct props.
     */
  return (
    <View style={styles.tabbar}>      
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

        if(['_sitemap', '+not-found'].includes(route.name)) return null;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <TabBarButton 
            key={route.name}
            style={styles.tabbarItem}
            onPress={onPress}
            isFocused={isFocused}
            routeName={route.name}
            color={isFocused? focusedColor: notFocusedColor}
            label={label}
          />
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
    tabbar: {
        position: 'absolute', 
        bottom: 18,
        left: 0, // stretch the bar across the screen (minus marginHorizontal)
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.background,
        marginHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderCurve: 'continuous',
        shadowColor: 'black',
        shadowOffset: {width: 0, height: 10},
        shadowRadius: 10,
        shadowOpacity: 0.1
    },
    tabbarItem: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 4
    }
})

export default TabBar