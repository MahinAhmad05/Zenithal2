import colors from "@/constants/colors";
import { StatusBar } from "expo-status-bar";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";

export default function Index() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.text}>INDEX</Text>
        <Image source={require('@/assets/images/logoZenithal.png')} style={{ width: 50, height: 500 }} />
        <Image source={require('@/assets/images/logoZenithal.png')} style={{ width: 50, height: 500 }} />
        <Image source={require('@/assets/images/logoZenithal.png')} style={{ width: 50, height: 500 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    // IKKE alignItems/justifyContent her – da kanke Scrolle utenfor bildene
  },
  scroll: {
    flex: 1,
    width: "100%",          // eller alignSelf: 'stretch'
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",   // sentrer innholdet i stedet
    padding: 16,
  },
  text: { color: "white" },
});
