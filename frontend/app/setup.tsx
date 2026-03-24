import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PlayerConfig, PlayerColor } from '../src/game/types';
import { PLAYER_COLORS } from '../src/game/constants';
import { useAuth } from '../src/contexts/AuthContext';

const DEFAULT_CONFIGS: PlayerConfig[] = [
  { color: 'red', name: 'Red', isAI: false, enabled: true },
  { color: 'green', name: 'Green', isAI: true, enabled: true },
  { color: 'yellow', name: 'Yellow', isAI: true, enabled: false },
  { color: 'blue', name: 'Blue', isAI: true, enabled: false },
];

export default function SetupScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [configs, setConfigs] = useState<PlayerConfig[]>(() => {
    const c = [...DEFAULT_CONFIGS];
    if (user) c[0].name = user.name?.split(' ')[0] || 'Red';
    return c;
  });

  const enabledCount = configs.filter(c => c.enabled).length;

  const toggle = (color: PlayerColor, field: 'isAI' | 'enabled') => {
    setConfigs(prev => prev.map(c => {
      if (c.color !== color) return c;
      if (field === 'enabled') {
        const newEnabled = !c.enabled;
        const otherEnabled = prev.filter(p => p.color !== color && p.enabled).length;
        if (!newEnabled && otherEnabled < 2) return c;
        return { ...c, enabled: newEnabled };
      }
      return { ...c, isAI: !c.isAI };
    }));
  };

  const applyPreset = (preset: 'all_human' | 'all_ai' | '2_human' | '3_human') => {
    setConfigs(prev => prev.map((c, i) => {
      if (preset === 'all_human') return { ...c, isAI: false, enabled: true };
      if (preset === 'all_ai') return { ...c, isAI: i > 0, enabled: true };
      if (preset === '2_human') return { ...c, isAI: i >= 2, enabled: true };
      if (preset === '3_human') return { ...c, isAI: i >= 3, enabled: i < 4 };
      return c;
    }));
  };

  const startGame = () => {
    const enabled = configs.filter(c => c.enabled);
    if (enabled.length < 2) return;
    router.push({ pathname: '/game', params: { config: JSON.stringify(enabled) } });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Game Setup</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Quick Presets */}
        <Text style={styles.sectionTitle}>Quick Presets</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetsRow} contentContainerStyle={styles.presetsContent}>
          <TouchableOpacity testID="preset-all-human" style={styles.presetChip} onPress={() => applyPreset('all_human')}>
            <Ionicons name="people" size={16} color="#2ED573" />
            <Text style={styles.presetText}>4 Humans</Text>
          </TouchableOpacity>
          <TouchableOpacity testID="preset-3-human" style={styles.presetChip} onPress={() => applyPreset('3_human')}>
            <Ionicons name="people-outline" size={16} color="#1E90FF" />
            <Text style={styles.presetText}>3 Humans + 1 AI</Text>
          </TouchableOpacity>
          <TouchableOpacity testID="preset-2-human" style={styles.presetChip} onPress={() => applyPreset('2_human')}>
            <Ionicons name="person" size={16} color="#FFA502" />
            <Text style={styles.presetText}>2 Humans + 2 AI</Text>
          </TouchableOpacity>
          <TouchableOpacity testID="preset-all-ai" style={styles.presetChip} onPress={() => applyPreset('all_ai')}>
            <Ionicons name="hardware-chip" size={16} color="#FF4757" />
            <Text style={styles.presetText}>1 Human vs 3 AI</Text>
          </TouchableOpacity>
        </ScrollView>

        <Text style={styles.sectionTitle}>Players ({enabledCount})</Text>
        <Text style={styles.hint}>Tap checkmark to enable/disable. Tap Human/AI button to switch.</Text>

        {configs.map(cfg => {
          const c = PLAYER_COLORS[cfg.color];
          return (
            <View key={cfg.color} testID={`player-card-${cfg.color}`}
              style={[styles.card, { borderLeftColor: c.primary, opacity: cfg.enabled ? 1 : 0.45 }]}
            >
              <View style={styles.cardLeft}>
                <TouchableOpacity
                  testID={`toggle-enable-${cfg.color}`}
                  onPress={() => toggle(cfg.color, 'enabled')}
                  style={[styles.enableBtn, { backgroundColor: cfg.enabled ? c.primary : '#4A4A5A' }]}
                >
                  <Ionicons name={cfg.enabled ? 'checkmark' : 'close'} size={18} color="#fff" />
                </TouchableOpacity>
                <View>
                  <Text style={styles.playerName}>{cfg.name}</Text>
                  <Text style={styles.playerType}>{cfg.isAI ? 'Computer' : 'Human'}</Text>
                </View>
              </View>

              {cfg.enabled && (
                <TouchableOpacity
                  testID={`toggle-ai-${cfg.color}`}
                  onPress={() => toggle(cfg.color, 'isAI')}
                  style={[styles.aiBtn, { backgroundColor: cfg.isAI ? '#3A3A52' : c.light }]}
                >
                  <Ionicons
                    name={cfg.isAI ? 'hardware-chip-outline' : 'person-outline'}
                    size={20}
                    color={cfg.isAI ? '#A0A0B8' : c.primary}
                  />
                  <Text style={[styles.aiBtnText, { color: cfg.isAI ? '#A0A0B8' : c.primary }]}>
                    {cfg.isAI ? 'AI' : 'Human'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={18} color="#A0A0B8" />
          <Text style={styles.infoText}>
            Roll a 6 to enter the board. Capture opponents by landing on them. First to get all 4 tokens home wins!
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          testID="start-game-btn"
          style={[styles.startBtn, { opacity: enabledCount >= 2 ? 1 : 0.5 }]}
          onPress={startGame}
          disabled={enabledCount < 2}
          activeOpacity={0.85}
        >
          <Text style={styles.startBtnText}>START GAME</Text>
          <Ionicons name="play" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 12,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#2A2A42', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: '#fff' },
  scroll: { paddingHorizontal: 20, paddingBottom: 100 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#fff', marginTop: 16 },
  hint: { fontSize: 13, color: '#636E82', marginTop: 4, marginBottom: 16 },
  card: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#242440', borderRadius: 16, padding: 16,
    borderLeftWidth: 4, marginBottom: 12,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  enableBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  playerName: { fontSize: 17, fontWeight: '700', color: '#fff' },
  playerType: { fontSize: 13, color: '#A0A0B8', marginTop: 2 },
  aiBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  aiBtnText: { fontSize: 13, fontWeight: '600' },
  infoBox: {
    flexDirection: 'row', gap: 10, backgroundColor: '#242440', borderRadius: 12, padding: 16, marginTop: 16,
  },
  infoText: { flex: 1, fontSize: 13, color: '#A0A0B8', lineHeight: 20 },
  presetsRow: { marginBottom: 16 },
  presetsContent: { gap: 8, paddingRight: 8 },
  presetChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#2A2A42', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20,
    borderWidth: 1, borderColor: '#3A3A52',
  },
  presetText: { color: '#E0E0F0', fontSize: 13, fontWeight: '600' },
  footer: { paddingHorizontal: 20, paddingBottom: 24, paddingTop: 12 },
  startBtn: {
    backgroundColor: '#FF4757', flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 16, borderRadius: 50,
    shadowColor: '#FF4757', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8,
  },
  startBtnText: { color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 2 },
});
