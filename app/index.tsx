import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';
import { globalStyles as styles } from '../src/styles/globalStyles';

export default function Title() {
  const router = useRouter();

  return (
    <View style={styles.titleContainer}>
      <FontAwesome5 name="dice" size={60} color="#4CAF50" />
      <Text style={styles.gameTitle}>Mexican</Text>

      <TouchableOpacity style={styles.playBtn} onPress={() => router.push('/add-players')}>
        <Text style={styles.playText}>▶ Play</Text>
      </TouchableOpacity>
    </View>
  );
}
