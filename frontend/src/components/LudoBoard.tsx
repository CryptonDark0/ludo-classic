import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { GameState, TokenData, PlayerColor } from '../game/types';
import { BOARD_CELLS, PLAYER_COLORS, HOME_BASE_POSITIONS, HOME_STRETCHES, MAIN_PATH, PLAYER_START_CELLS, CENTER_POSITION } from '../game/constants';
import { getTokenGridPos } from '../game/engine';

interface Props {
  gameState: GameState;
  onTokenPress: (id: string) => void;
  validTokenIds: string[];
}

const { width: SCREEN_W } = Dimensions.get('window');
const BOARD_SIZE = Math.min(SCREEN_W - 24, 420);
const CELL = BOARD_SIZE / 15;
const TOKEN_SIZE = CELL * 0.72;
const TOUCH_SIZE = Math.max(TOKEN_SIZE + 12, 36);

function getStackOffsets(count: number): { dx: number; dy: number }[] {
  const o = CELL * 0.14;
  if (count <= 1) return [{ dx: 0, dy: 0 }];
  if (count === 2) return [{ dx: -o, dy: 0 }, { dx: o, dy: 0 }];
  if (count === 3) return [{ dx: -o, dy: -o }, { dx: o, dy: -o }, { dx: 0, dy: o }];
  return [{ dx: -o, dy: -o }, { dx: o, dy: -o }, { dx: -o, dy: o }, { dx: o, dy: o }];
}

// Pulsing token for valid moves
const PulsingToken = React.memo(({ token, x, y, isValid, onPress }: {
  token: TokenData; x: number; y: number; isValid: boolean; onPress: () => void;
}) => {
  const pulse = useSharedValue(1);
  React.useEffect(() => {
    if (isValid) {
      pulse.value = withRepeat(withSequence(
        withTiming(1.25, { duration: 400 }), withTiming(1, { duration: 400 })
      ), -1, true);
    } else {
      pulse.value = withTiming(1, { duration: 150 });
    }
  }, [isValid]);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  const color = PLAYER_COLORS[token.color];

  return (
    <TouchableOpacity
      testID={`token-${token.id}`}
      activeOpacity={isValid ? 0.7 : 1}
      disabled={!isValid}
      onPress={onPress}
      style={[styles.tokenTouch, {
        left: x - TOUCH_SIZE / 2,
        top: y - TOUCH_SIZE / 2,
        width: TOUCH_SIZE,
        height: TOUCH_SIZE,
        zIndex: isValid ? 100 : 50,
      }]}
    >
      <Animated.View style={[animStyle, styles.tokenOuter, {
        width: TOKEN_SIZE, height: TOKEN_SIZE, borderRadius: TOKEN_SIZE / 2,
        backgroundColor: color.primary,
        borderColor: isValid ? '#FFD700' : '#fff',
        borderWidth: isValid ? 3 : 2,
        shadowColor: color.dark,
      }]}>
        <View style={[styles.tokenInner, {
          width: TOKEN_SIZE * 0.45, height: TOKEN_SIZE * 0.45, borderRadius: TOKEN_SIZE * 0.225,
        }]} />
      </Animated.View>
    </TouchableOpacity>
  );
});

const HomeZone = React.memo(({ color, top, left }: { color: PlayerColor; top: number; left: number }) => {
  const c = PLAYER_COLORS[color];
  const zone = CELL * 6;
  const inner = zone * 0.58;
  const pad = (zone - inner) / 2;
  const slot = inner * 0.34;
  const gap = (inner - slot * 2) / 3;

  return (
    <View style={[styles.homeZone, { top, left, width: zone, height: zone, backgroundColor: c.primary }]}>
      <View style={[styles.homeInner, { top: pad, left: pad, width: inner, height: inner }]}>
        {[0, 1, 2, 3].map(i => (
          <View key={i} style={[styles.homeSlot, {
            left: gap + (i % 2) * (slot + gap),
            top: gap + Math.floor(i / 2) * (slot + gap),
            width: slot, height: slot, borderRadius: slot / 2,
            backgroundColor: c.light, borderColor: c.primary,
          }]} />
        ))}
      </View>
    </View>
  );
});

const CenterArea = React.memo(() => {
  const size = CELL * 3;
  const half = size / 2;
  return (
    <View style={[styles.center, { top: 6 * CELL, left: 6 * CELL, width: size, height: size }]}>
      <View style={[styles.centerQuad, { top: 0, left: 0, width: half, height: half, backgroundColor: PLAYER_COLORS.red.primary }]} />
      <View style={[styles.centerQuad, { top: 0, left: half, width: half, height: half, backgroundColor: PLAYER_COLORS.green.primary }]} />
      <View style={[styles.centerQuad, { top: half, left: 0, width: half, height: half, backgroundColor: PLAYER_COLORS.blue.primary }]} />
      <View style={[styles.centerQuad, { top: half, left: half, width: half, height: half, backgroundColor: PLAYER_COLORS.yellow.primary }]} />
      <View style={styles.centerStar}>
        <Text style={styles.starText}>★</Text>
      </View>
    </View>
  );
});

export default function LudoBoard({ gameState, onTokenPress, validTokenIds }: Props) {
  // Compute token positions
  const tokenPositions = useMemo(() => {
    const positions: { token: TokenData; x: number; y: number }[] = [];
    const gridGroups = new Map<string, TokenData[]>();

    for (const player of gameState.players) {
      for (const token of player.tokens) {
        if (token.position === -1) {
          const hp = HOME_BASE_POSITIONS[token.color][token.index];
          positions.push({ token, x: hp[1] * CELL + CELL / 2, y: hp[0] * CELL + CELL / 2 });
        } else {
          const gp = getTokenGridPos(token);
          const key = `${gp[0]},${gp[1]}`;
          if (!gridGroups.has(key)) gridGroups.set(key, []);
          gridGroups.get(key)!.push(token);
        }
      }
    }

    for (const [key, tokens] of gridGroups) {
      const [r, c] = key.split(',').map(Number);
      const cx = c * CELL + CELL / 2;
      const cy = r * CELL + CELL / 2;
      const offsets = getStackOffsets(tokens.length);
      tokens.forEach((t, i) => {
        positions.push({ token: t, x: cx + offsets[i].dx, y: cy + offsets[i].dy });
      });
    }
    return positions;
  }, [gameState.players]);

  return (
    <View testID="ludo-board" style={[styles.board, { width: BOARD_SIZE, height: BOARD_SIZE }]}>
      {/* Board background */}
      <View style={[styles.boardBg, { width: BOARD_SIZE, height: BOARD_SIZE }]} />

      {/* Home zones */}
      <HomeZone color="red" top={0} left={0} />
      <HomeZone color="green" top={0} left={9 * CELL} />
      <HomeZone color="yellow" top={9 * CELL} left={9 * CELL} />
      <HomeZone color="blue" top={9 * CELL} left={0} />

      {/* Path cells */}
      {BOARD_CELLS.map(cell => (
        <View key={`${cell.row}-${cell.col}`} style={[styles.cell, {
          top: cell.row * CELL, left: cell.col * CELL,
          width: CELL, height: CELL,
          backgroundColor: cell.backgroundColor,
        }]}>
          {cell.isSafe && <Text style={styles.safeStar}>★</Text>}
          {cell.isStart && <View style={[styles.startArrow, { borderBottomColor: '#fff' }]} />}
        </View>
      ))}

      {/* Center */}
      <CenterArea />

      {/* Tokens */}
      {tokenPositions.map(({ token, x, y }) => (
        <PulsingToken
          key={token.id}
          token={token}
          x={x}
          y={y}
          isValid={validTokenIds.includes(token.id)}
          onPress={() => onTokenPress(token.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#2D3436',
  },
  boardBg: {
    position: 'absolute',
    backgroundColor: '#F0F4F8',
  },
  homeZone: {
    position: 'absolute',
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  homeInner: {
    position: 'absolute',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  homeSlot: {
    position: 'absolute',
    borderWidth: 2,
  },
  cell: {
    position: 'absolute',
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeStar: {
    fontSize: CELL * 0.55,
    color: '#DAA520',
    fontWeight: '700',
  },
  startArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: CELL * 0.18,
    borderRightWidth: CELL * 0.18,
    borderBottomWidth: CELL * 0.3,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  center: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.15)',
    overflow: 'hidden',
  },
  centerQuad: {
    position: 'absolute',
  },
  centerStar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starText: {
    fontSize: CELL * 1.2,
    color: '#FFD700',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  tokenTouch: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenOuter: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 3,
    elevation: 6,
  },
  tokenInner: {
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
});
