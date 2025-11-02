import { View, Text } from 'react-native';
import { globalStyles as styles } from '../src/styles/globalStyles';

export default function Rules() {
  return (
    <View style={styles.container}>
      <Text style={styles.pageTitle}>📜 How to Play</Text>
      <Text style={styles.rulesText}>
        Rules coming soon… once gameplay logic is ready.
      </Text>
    </View>
  );
}
