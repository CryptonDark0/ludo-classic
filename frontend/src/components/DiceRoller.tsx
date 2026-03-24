import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withSequence, withTiming, withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { PlayerColor } from '../game/types';
import { PLAYER_COLORS } from '../game/constants';

interface Props {
  diceValue: number | null;
  onRoll: () => void;
  canRoll: boolean;
  currentColor: PlayerColor;
}

const DICE_SIZE = 64;
const DOT_SIZE = 10;

// Standard dice dot positions in a 3x3 grid
const DOT_PATTERNS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 2], [2, 0]],
  3: [[0, 2], [1, 1], [2, 0]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};

export default function DiceRoller({ diceValue, onRoll, canRoll, currentColor }: Props) {
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const color = PLAYER_COLORS[currentColor];

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ rotateZ: `${rotation.value}deg` }, { scale: scale.value }],
  }));

  const handleRoll = useCallback(() => {
    if (!canRoll) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    rotation.value = withSequence(
      withTiming(360, { duration: 150 }),
      withTiming(720, { duration: 150 }),
      withSpring(0, { damping: 12, stiffness: 90 }),
    );
    scale.value = withSequence(
      withTiming(1.15, { duration: 80 }),
      withSpring(1, { damping: 12 }),
    );
    onRoll();
  }, [canRoll, onRoll]);

  const dots = DOT_PATTERNS[diceValue || 1] || DOT_PATTERNS[1];

  return (
    <View testID="dice-area" style={styles.container}>
      <TouchableOpacity
        testID="roll-dice-btn"
        onPress={handleRoll}
        disabled={!canRoll}
        activeOpacity={0.8}
        style={[styles.rollBtn, {
          backgroundColor: canRoll ? color.primary : '#B2BEC3',
          shadowColor: canRoll ? color.dark : '#636E72',
        }]}
      >
        <Animated.View style={[styles.dice, animStyle]}>
          <View style={styles.dotGrid}>
            {dots.map(([r, c], i) => {
              const cellW = (DICE_SIZE - 20) / 3;
              return (
                <View key={i} style={[styles.dot, {
                  top: 10 + r * cellW + (cellW - DOT_SIZE) / 2,
                  left: 10 + c * cellW + (cellW - DOT_SIZE) / 2,
                }]} />
              );
            })}
          </View>
        </Animated.View>
        {canRoll && <Text style={styles.rollText}>TAP TO ROLL</Text>}
        {!canRoll && diceValue && <Text style={styles.valueText}>{diceValue}</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  rollBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  dice: {
    width: DICE_SIZE,
    height: DICE_SIZE,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#DFE6E9',
    position: 'relative',
  },
  dotGrid: {
    flex: 1,
    position: 'relative',
  },
  dot: {
    position: 'absolute',
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: '#2D3436',
  },
  rollText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  valueText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '700',
  },
});
