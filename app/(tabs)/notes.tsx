import { StatusBar } from "expo-status-bar"; //Viser batteri+tid øverst
import { StyleSheet, Text, View } from "react-native";

export default function notes() {
  return (
    <View style={styles.container}>
      {/*Viser batteri+tid øverst*/}
      <StatusBar style="light"/> 

      <Text style={styles.text}>NOTES</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "pink",
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  text: {
    color: "white"
  },
})