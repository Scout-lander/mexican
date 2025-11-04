import { useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { globalStyles as styles } from "../src/styles/globalStyles";

export default function Splash() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => router.replace("/"), 2000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <View style={[styles.splashContainer, { justifyContent: "space-between", paddingVertical: 60 }]}>
      {/* 🎲 Title & Loader */}
      <View style={{ alignItems: "center" }}>
        <Text style={styles.splashTitle}>🎲 Mexican</Text>
        <ActivityIndicator size="large" color="#4CAF50" style={{ marginTop: 20 }} />
      </View>

      {/* 👣 Footer */}
      <Text
        style={{
          color: "#aaa",
          fontSize: 14,
          textAlign: "center",
          opacity: 0.7,
          letterSpacing: 0.5,
        }}
      >
        Coded by <Text style={{ color: "#4CAF50", fontWeight: "bold" }}>ChonkyVibes</Text>
      </Text>
    </View>
  );
}
