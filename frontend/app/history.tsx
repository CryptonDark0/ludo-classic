import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../src/contexts/AuthContext';
import { fetchMatchHistory } from '../src/utils/api';
import { PLAYER_COLORS } from '../src/game/constants';
import { PlayerColor } from '../src/game/types';

interface MatchData {
  match_id: string;
  players: Array<{ name: string; color: string; is_ai: boolean; finished_position: number }>;
  winner_color: string;
  total_moves: number;
  duration_seconds: number;
  created_at: string;
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export default function HistoryScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [matches, setMatches] = useState<MatchData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const data = await fetchMatchHistory();
      setMatches(data);
    } catch (e) {
      console.log('Match history error:', e);
    }
    setLoading(false);
  };

  const renderMatch = ({ item }: { item: MatchData }) => {
    const winnerColor = item.winner_color as PlayerColor;
    const wc = PLAYER_COLORS[winnerColor] || PLAYER_COLORS.red;
    const isWinner = item.players.some(
      p => p.color === item.winner_color && !p.is_ai && user?.user_id
    );

    return (
      <View testID={`match-${item.match_id}`} style={styles.matchCard}>
        <View style={styles.matchHeader}>
          <View style={[styles.resultBadge, { backgroundColor: isWinner ? '#2ED573' + '20' : '#FF4757' + '20' }]}>
            <Text style={[styles.resultText, { color: isWinner ? '#2ED573' : '#FF4757' }]}>
              {isWinner ? 'WIN' : 'LOSS'}
            </Text>
          </View>
          <Text style={styles.matchDate}>{formatDate(item.created_at)}</Text>
        </View>

        <View style={styles.playersRow}>
          {item.players.map((p, i) => {
            const pc = PLAYER_COLORS[p.color as PlayerColor] || PLAYER_COLORS.red;
            const isMatchWinner = p.color === item.winner_color;
            return (
              <View key={i} style={styles.playerChip}>
                <View style={[styles.playerDot, { backgroundColor: pc.primary }]} />
                <Text style={[styles.playerChipName, isMatchWinner && { color: '#FFD700', fontWeight: '700' }]}>
                  {p.name}
                  {p.is_ai ? ' (AI)' : ''}
                  {isMatchWinner ? ' 👑' : ''}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.matchStats}>
          <View style={styles.matchStat}>
            <Ionicons name="dice-outline" size={14} color="#636E82" />
            <Text style={styles.matchStatText}>{item.total_moves} moves</Text>
          </View>
          <View style={styles.matchStat}>
            <Ionicons name="time-outline" size={14} color="#636E82" />
            <Text style={styles.matchStatText}>{formatDuration(item.duration_seconds)}</Text>
          </View>
          <View style={styles.matchStat}>
            <View style={[styles.winnerDot, { backgroundColor: wc.primary }]} />
            <Text style={[styles.matchStatText, { color: wc.primary }]}>
              {winnerColor.charAt(0).toUpperCase() + winnerColor.slice(1)} won
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity testID="history-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Match History</Text>
      </View>

      {!user ? (
        <View style={styles.emptyState}>
          <Ionicons name="lock-closed-outline" size={48} color="#3A3A52" />
          <Text style={styles.emptyTitle}>Sign in required</Text>
          <Text style={styles.emptyText}>Sign in to view your match history</Text>
        </View>
      ) : loading ? (
        <ActivityIndicator size="large" color="#FF4757" style={{ marginTop: 40 }} />
      ) : matches.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="game-controller-outline" size={48} color="#3A3A52" />
          <Text style={styles.emptyTitle}>No matches yet</Text>
          <Text style={styles.emptyText}>Play some games and your history will appear here!</Text>
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(item) => item.match_id}
          renderItem={renderMatch}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#2A2A42', alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: 24, fontWeight: '700', color: '#fff' },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  matchCard: {
    backgroundColor: '#242440', borderRadius: 16, padding: 18, marginBottom: 12,
  },
  matchHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12,
  },
  resultBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  resultText: { fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  matchDate: { color: '#636E82', fontSize: 12 },
  playersRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  playerChip: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  playerDot: { width: 10, height: 10, borderRadius: 5 },
  playerChipName: { color: '#A0A0B8', fontSize: 13 },
  matchStats: { flexDirection: 'row', gap: 16 },
  matchStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  matchStatText: { color: '#636E82', fontSize: 12 },
  winnerDot: { width: 8, height: 8, borderRadius: 4 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emptyTitle: { color: '#636E82', fontSize: 18, fontWeight: '700', marginTop: 16 },
  emptyText: { color: '#4A4A5A', fontSize: 14, marginTop: 8, textAlign: 'center' },
});
