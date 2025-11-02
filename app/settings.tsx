import { useState } from 'react';
import { View, Text, Switch } from 'react-native';
import Slider from '@react-native-community/slider';
import { globalStyles as styles } from '../src/styles/globalStyles';

export default function Settings() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [sfxVolume, setSfxVolume] = useState(0.5);

  return (
    <View style={styles.container}>
      <Text style={styles.pageTitle}>⚙ Settings</Text>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Dark Mode</Text>
        <Switch
          value={isDarkMode}
          onValueChange={setIsDarkMode}
          trackColor={{ false: '#767577', true: '#4CAF50' }}
          thumbColor={isDarkMode ? '#81C784' : '#f4f3f4'}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>SFX Volume</Text>
        <Slider
          style={{ flex: 1, marginLeft: 10 }}
          minimumValue={0}
          maximumValue={1}
          value={sfxVolume}
          onValueChange={setSfxVolume}
          minimumTrackTintColor="#4CAF50"
          maximumTrackTintColor="#777"
          thumbTintColor="#4CAF50"
        />
        <Text style={styles.settingValue}>{Math.round(sfxVolume * 100)}%</Text>
      </View>
    </View>
  );
}
