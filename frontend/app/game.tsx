import React, { useMemo, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PlayerConfig } from '../src/game/types';
import { PLAYER_COLORS } from '../src/game/constants';
import { useGameEngine } from '../src/game/engine';
import { useAuth } from '../src/contexts/AuthContext';
import { saveMatch } from '../src/utils/api';
import LudoBoard from '../src/components/LudoBoard';
import DiceRoller from '../src/components/DiceRoller';
import WinnerModal from '../src/components/WinnerModal';

export default function GameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ config: string }>();
  const { user } = useAuth();
  const startTimeRef = useRef(Date.now());
  const matchSavedRef = useRef(false);
  const moveCountRef = useRef(0);

  const configs = useMemo<PlayerConfig[]>(() => {
    try { return JSON.parse(params.config || '[]'); }
    catch { return []; }
  }, [params.config]);

  const { state, rollDice, selectToken, resetGame } = useGameEngine(configs);
  const current = state.players[state.currentPlayerIndex];
  const canRoll = !state.hasRolled && !state.winner && current && !current.isAI;

  // Track move count
  useEffect(() => {
    if (state.diceValue !== null) moveCountRef.current++;
  }, [state.diceValue]);

  // Save match when winner is determined
  useEffect(() => {
    if (state.winner && !matchSavedRef.current) {
      matchSavedRef.current = true;
      const duration = Math.round((Date.now() - startTimeRef.current) / 1000);
      const matchData = {
        players: state.players.map((p, i) => ({
          user_id: !p.isAI && user ? user.user_id : undefined,
          name: p.name,
          color: p.color,
          is_ai: p.isAI,
          finished_position: state.rankings.indexOf(p.color) + 1 || 0,
        })),
        winner_color: state.winner,
        total_moves: moveCountRef.current,
        duration_seconds: duration,
      };
      saveMatch(matchData);
    }
  }, [state.winner]);

  const handleReset = () => {
    matchSavedRef.current = false;
    moveCountRef.current = 0;
    startTimeRef.current = Date.now();
    resetGame();
  };

  const handlePlayAgain = () => {
    handleReset();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity testID="game-back-btn" onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="arrow-back" size={20} color="#fff" />
        </TouchableOpacity>

        <View style={styles.playerIndicators}>
          {state.players.map((p, i) => {
            const isActive = i === state.currentPlayerIndex;
            const allDone = p.tokens.every(t => t.position >= 58);
            const c = PLAYER_COLORS[p.color];
            const finished = p.tokens.filter(t => t.position >= 58).length;
            return (
              <View key={p.color} testID={`player-indicator-${p.color}`}
                style={[styles.indicator, {
                  backgroundColor: isActive ? c.primary : '#2A2A42',
                  borderColor: isActive ? '#FFD700' : 'transparent',
                  borderWidth: isActive ? 2 : 0,
                  opacity: allDone ? 0.5 : 1,
                }]}
              >
                <Text style={[styles.indicatorText, { color: isActive ? '#fff' : '#A0A0B8' }]}>
                  {p.color.charAt(0).toUpperCase()}
                </Text>
                {p.isAI && <Ionicons name="hardware-chip-outline" size={9} color={isActive ? '#fff' : '#636E72'} />}
                {finished > 0 && (
                  <View style={styles.finishBadge}>
                    <Text style={styles.finishBadgeText}>{finished}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        <TouchableOpacity testID="reset-game-btn" onPress={handleReset} style={styles.headerBtn}>
          <Ionicons name="refresh" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Message */}
      <View style={styles.messageBar}>
        <Text testID="game-message" style={styles.messageText} numberOfLines={1}>{state.message}</Text>
      </View>

      {/* Board */}
      <View style={styles.boardWrapper}>
        <LudoBoard gameState={state} onTokenPress={selectToken} validTokenIds={state.validTokenIds} />
      </View>

      {/* Dice */}
      {current && (
        <DiceRoller diceValue={state.diceValue} onRoll={rollDice} canRoll={canRoll} currentColor={current.color} />
      )}

      {/* Winner Modal */}
      {state.winner && (
        <WinnerModal
          visible={!!state.winner}
          winner={state.winner}
          rankings={state.rankings}
          onPlayAgain={handlePlayAgain}
          onGoHome={() => router.replace('/(tabs)')}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 12, paddingVertical: 8,
  },
  headerBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#2A2A42', alignItems: 'center', justifyContent: 'center',
  },
  playerIndicators: { flexDirection: 'row', gap: 8 },
  indicator: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  indicatorText: { fontSize: 14, fontWeight: '800' },
  finishBadge: {
    position: 'absolute', top: -2, right: -2,
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: '#FFD700', alignItems: 'center', justifyContent: 'center',
  },
  finishBadgeText: { fontSize: 9, fontWeight: '800', color: '#2D3436' },
  messageBar: {
    marginHorizontal: 16, paddingVertical: 8, paddingHorizontal: 16,
    backgroundColor: '#242440', borderRadius: 12, marginBottom: 8,
  },
  messageText: { color: '#E0E0F0', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  boardWrapper: { alignItems: 'center', paddingHorizontal: 12 },
});
