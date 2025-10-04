import { StyleSheet, View } from "react-native";

export default function todo() {
  return (
    <View style={styles.container}>
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "purple",
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  text: {
    color: "white"
  },
})