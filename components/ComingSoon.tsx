// Shared placeholder for modules that are planned but not built yet.
// Used by the Profile, Learn, Notes and Activity tabs, Settings and the store.
import colors from '@/constants/colors';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { ComponentProps, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type ComingSoonProps = {
  title: string;
  description: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  children?: ReactNode;
};

export default function ComingSoon({ title, description, icon, children }: ComingSoonProps) {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={44} color={colors.zenithalGold} />
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>

      <View style={styles.badge}>
        <Text style={styles.badgeText}>Coming soon</Text>
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 80, // room for the floating tab bar
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.charcoal,
    borderWidth: 0.8,
    borderColor: colors.zenithalGold,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    color: 'white',
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 10,
  },
  description: {
    color: colors.zenithalGray,
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 20,
  },
  badge: {
    borderRadius: 20,
    borderWidth: 0.8,
    borderColor: colors.zenithalGold,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  badgeText: {
    color: colors.zenithalGold,
    fontSize: 14,
    fontWeight: '600',
  },
});
