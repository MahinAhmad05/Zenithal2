import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { StatusBar } from "expo-status-bar";
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Index() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.text}>ACTIVITY</Text>


      <View style={{ gap: 10 }}>
        <Pressable
          //TEST AV ONBOARDING FØRST ETTER LASTET NED (SE VID 03.10.25)
          //Trykk på knappen, skriv r i terminal.
          onPress={async () => {
            const before = await AsyncStorage.getItem('hasCompletedOnboarding');
            await AsyncStorage.removeItem('hasCompletedOnboarding');
            const after = await AsyncStorage.getItem('hasCompletedOnboarding');

            console.log('🧹 BEFORE:', before);
            console.log('🧹 AFTER:', after);
            alert(
              `✅ AsyncStorage cleared!\n\n` +
              `Before: ${before}\n` +
              `After: ${after}`
            );
          }}
          style={{ padding: 20, backgroundColor: 'red', borderRadius: 10 }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold', textAlign: 'center' }}>
            🧹 Clear & Test as New User
          </Text>
        </Pressable>
      </View>

      <View>
        <TouchableOpacity
          onPress={() => router.push('/onboarding')}
        >
          <Text style={styles.text}>Go to onboarding</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "orange",
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  text: {
    color: "white",
    marginBottom: 20,
    fontSize: 24
  },
})