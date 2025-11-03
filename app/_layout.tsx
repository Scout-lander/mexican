
import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="splash" />
      <Stack.Screen name="index" />
      <Stack.Screen name="add-players" />
      <Stack.Screen name="rules" />
      <Stack.Screen name="settings" />
    </Stack>

  );
}
