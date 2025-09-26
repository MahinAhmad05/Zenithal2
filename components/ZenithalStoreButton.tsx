//Button used in header for Zenithal store page
import colors from '@/constants/colors';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';

export default function ZenithalStoreButton() {
  const router = useRouter();

  return (
    <View>
      <TouchableOpacity
        onPress={() => router.push('/zenithalStore')}
        accessibilityLabel="Zenithal-Store"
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