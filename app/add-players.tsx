import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { globalStyles as styles } from '../src/styles/globalStyles';

export default function AddPlayers() {
  const router = useRouter();
  const [players, setPlayers] = useState<{ name: string }[]>([
    { name: 'Player 1' },
    { name: 'Player 2' },
  ]);

  // 🔹 Load saved players from AsyncStorage
  useEffect(() => {
    const loadPlayers = async () => {
      try {
        const saved = await AsyncStorage.getItem('mexican_players');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setPlayers(parsed);
          }
        }
      } catch (e) {
        console.warn('Failed to load saved players:', e);
      }
    };
    loadPlayers();
  }, []);

  // 🔹 Save players every time they change
  useEffect(() => {
    AsyncStorage.setItem('mexican_players', JSON.stringify(players)).catch((e) =>
      console.warn('Failed to save players:', e)
    );
  }, [players]);

  const addPlayer = () => {
    if (players.length < 12) {
      const updated = [...players, { name: `Player ${players.length + 1}` }];
      setPlayers(updated);
    }
  };

  const removePlayer = (i: number) => {
    if (players.length > 2) {
      const updated = players.filter((_, idx) => idx !== i);
      setPlayers(updated);
    }
  };

  const updateName = (i: number, name: string) => {
    const updated = [...players];
    updated[i].name = name;
    setPlayers(updated);
  };

  const startGame = () => {
    router.push({
      pathname: '/game',
      params: { playersJSON: JSON.stringify(players) },
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <Text style={styles.addPlayersTitle}>Players</Text>

      <FlatList
        data={players}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={{ alignItems: 'center', width: '100%' }}
        renderItem={({ item, index }) => (
          <View style={styles.playerRow}>
            <TextInput
              style={styles.input}
              value={item.name}
              onChangeText={(text) => updateName(index, text)}
              placeholder={`Player ${index + 1}`}
              placeholderTextColor="#888"
              textAlign="center"
            />
            {players.length > 2 && (
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => removePlayer(index)}
              >
                <Text style={styles.removeText}>✖</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />

      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.addBtn, players.length >= 12 && styles.disabled]}
          onPress={addPlayer}
          disabled={players.length >= 12}
        >
          <Text style={styles.addText}>+ Add Player</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.continueBtn} onPress={startGame}>
          <Text style={styles.continueText}>Continue ➜</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
