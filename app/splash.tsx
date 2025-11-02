import { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { globalStyles as styles } from '../src/styles/globalStyles';

export default function Splash() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => router.replace('/'), 2000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <View style={styles.splashContainer}>
      <Text style={styles.splashTitle}>🎲 Mexican</Text>
      <ActivityIndicator size="large" color="#4CAF50" />
    </View>
  );
}
