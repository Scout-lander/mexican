import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';
import { globalStyles as styles } from '../src/styles/globalStyles';

export default function Title() {
  const router = useRouter();

  return (
    <View style={[styles.titleContainer, { justifyContent: 'center' }]}>
      <FontAwesome5 name="dice" size={60} color="#4CAF50" />
      <Text style={styles.gameTitle}>Mexican</Text>

      <TouchableOpacity style={styles.playBtn} onPress={() => router.push('/add-players')}>
        <Text style={styles.playText}>▶ Play</Text>
      </TouchableOpacity>

      {/* 💻 Footer */}
      <Text
        style={{
          position: 'absolute',
          bottom: 30,
          width: '100%',
          textAlign: 'center',
          color: '#666',
          fontSize: 14,
          letterSpacing: 1,
        }}
      >
        Coded by <Text style={{ color: '#4CAF50', fontWeight: 'bold' }}>ChonkyVibes</Text>
      </Text>
    </View>
  );
}
