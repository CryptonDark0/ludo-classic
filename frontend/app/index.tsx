import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { PLAYER_COLORS } from '../src/game/constants';

const { width } = Dimensions.get('window');

const DICE_DOT_PATTERNS: Record<number, [number, number][]> = {
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};

function DecorDice({ size, value }: { size: number; value: number }) {
  const dots = DICE_DOT_PATTERNS[value] || DICE_DOT_PATTERNS[6];
  const dotSize = size * 0.14;
  const cellW = (size - size * 0.3) / 3;

  return (
    <View style={[diceStyles.dice, { width: size, height: size, borderRadius: size * 0.18 }]}>
      {dots.map(([r, c], i) => (
        <View key={i} style={[diceStyles.dot, {
          width: dotSize, height: dotSize, borderRadius: dotSize / 2,
          top: size * 0.15 + r * cellW + (cellW - dotSize) / 2,
          left: size * 0.15 + c * cellW + (cellW - dotSize) / 2,
        }]} />
      ))}
    </View>
  );
}

const diceStyles = StyleSheet.create({
  dice: { backgroundColor: '#fff', position: 'relative', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 8 },
  dot: { position: 'absolute', backgroundColor: '#2D3436' },
});

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Title */}
        <View style={styles.titleBlock}>
          <View style={styles.titleRow}>
            <Text style={[styles.letter, { color: PLAYER_COLORS.red.primary }]}>L</Text>
            <Text style={[styles.letter, { color: PLAYER_COLORS.green.primary }]}>U</Text>
            <Text style={[styles.letter, { color: PLAYER_COLORS.blue.primary }]}>D</Text>
            <Text style={[styles.letter, { color: PLAYER_COLORS.yellow.primary }]}>O</Text>
          </View>
          <Text style={styles.subtitle}>Classic Board Game</Text>
        </View>

        {/* Decorative dice */}
        <View style={styles.diceRow}>
          <View style={{ transform: [{ rotate: '-15deg' }] }}>
            <DecorDice size={70} value={6} />
          </View>
          <View style={{ transform: [{ rotate: '10deg' }], marginTop: -20 }}>
            <DecorDice size={60} value={6} />
          </View>
        </View>

        {/* Color dots decoration */}
        <View style={styles.dotsRow}>
          {(['red', 'green', 'blue', 'yellow'] as const).map(c => (
            <View key={c} style={[styles.colorDot, { backgroundColor: PLAYER_COLORS[c].primary }]} />
          ))}
        </View>

        {/* Buttons */}
        <TouchableOpacity
          testID="new-game-btn"
          style={styles.playBtn}
          onPress={() => router.push('/setup')}
          activeOpacity={0.85}
        >
          <Text style={styles.playBtnText}>NEW GAME</Text>
        </TouchableOpacity>

        <Text style={styles.tagline}>Roll the dice, race to the finish!</Text>
      </View>

      <Text style={styles.footer}>Made with Emergent</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  titleBlock: { alignItems: 'center', marginBottom: 40 },
  titleRow: { flexDirection: 'row', gap: 4, marginBottom: 8 },
  letter: { fontSize: 64, fontWeight: '900', letterSpacing: -2 },
  subtitle: { fontSize: 18, color: '#A0A0B8', fontWeight: '500', letterSpacing: 2 },
  diceRow: { flexDirection: 'row', gap: 24, alignItems: 'center', marginBottom: 40 },
  dotsRow: { flexDirection: 'row', gap: 16, marginBottom: 48 },
  colorDot: { width: 12, height: 12, borderRadius: 6 },
  playBtn: {
    backgroundColor: '#FF4757',
    paddingHorizontal: 48,
    paddingVertical: 18,
    borderRadius: 50,
    shadowColor: '#FF4757',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
    marginBottom: 20,
    width: width * 0.7,
    alignItems: 'center',
  },
  playBtnText: { color: '#fff', fontSize: 20, fontWeight: '800', letterSpacing: 3 },
  tagline: { color: '#636E82', fontSize: 14, fontWeight: '400' },
  footer: { color: '#3A3A52', textAlign: 'center', paddingBottom: 20, fontSize: 12 },
});
