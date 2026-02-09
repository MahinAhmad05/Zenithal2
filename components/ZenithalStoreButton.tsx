
//Button used in header for Zenithal store page
import colors from '@/constants/colors';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
export default function ZenithalStoreButton() {
  const router = useRouter();
  return (
    <View>
      <TouchableOpacity
        onPress={() => router.push('/zenithalStore')}
        style={styles.container}
      >
        <FontAwesome
          name="shopping-bag"
          size={26}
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
