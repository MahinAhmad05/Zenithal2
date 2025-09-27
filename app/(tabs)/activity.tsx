import { StatusBar } from "expo-status-bar"; //Viser batteri+tid øverst
import { StyleSheet, Text, View } from "react-native";

export default function Index() {
  return (
    <View style={styles.container}>
      {/*Viser batteri+tid øverst*/}
      <StatusBar style="light"/> 

      <Text style={styles.text}>ACTIVITY</Text>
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
    color: "white"
  },
})