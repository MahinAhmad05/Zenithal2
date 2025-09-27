// Button used in header for settings page
import colors from '@/constants/colors';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

export default function SettingsPageButton() {
  const router = useRouter();

  return (
    <View>
      <TouchableOpacity
        onPress={() => router.push('/settingsPage')}
        accessibilityLabel="Settings"
        style={styles.container}
      >
        <Ionicons
          name="settings-outline"
          size={28}
          color={colors.zenithalGray}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 35,
    height: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
