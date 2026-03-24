import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/contexts/AuthContext';
import { fetchLeaderboard } from '../../src/utils/api';
import { PLAYER_COLORS } from '../../src/game/constants';

interface LeaderEntry {
  user_id: string;
  name: string;
  picture: string;
  wins: number;
  total_games: number;
  win_rate: number;
}

export default function LeaderboardTab() {
  const { user } = useAuth();
  const [data, setData] = useState<LeaderEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await fetchLeaderboard();
      setData(result);
    } catch (e) {
      console.log('Leaderboard error:', e);
    }
    setLoading(false);
  };

  const getMedalColor = (index: number) => {
    if (index === 0) return '#FFD700';
    if (index === 1) return '#C0C0C0';
    if (index === 2) return '#CD7F32';
    return '#636E82';
  };

  const renderItem = ({ item, index }: { item: LeaderEntry; index: number }) => {
    const isMe = user?.user_id === item.user_id;
    return (
      <View testID={`leaderboard-row-${index}`}
        style={[styles.row, isMe && styles.rowHighlight]}
      >
        <View style={styles.rankCol}>
          {index < 3 ? (
            <Ionicons name="medal" size={24} color={getMedalColor(index)} />
          ) : (
            <Text style={styles.rankText}>{index + 1}</Text>
          )}
        </View>
        <View style={styles.playerCol}>
          <Text style={[styles.playerName, isMe && { color: '#FF4757' }]} numberOfLines={1}>
            {item.name}{isMe ? ' (You)' : ''}
          </Text>
          <Text style={styles.playerGames}>{item.total_games} games</Text>
        </View>
        <View style={styles.statsCol}>
          <Text style={styles.winsText}>{item.wins}</Text>
          <Text style={styles.winRateText}>{item.win_rate}%</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="trophy" size={28} color="#FFD700" />
        <Text style={styles.title}>Leaderboard</Text>
      </View>

      {!user && (
        <View style={styles.authBanner}>
          <Ionicons name="lock-closed" size={18} color="#FFA502" />
          <Text style={styles.authText}>Sign in to appear on the leaderboard</Text>
        </View>
      )}

      {loading ? (
        <ActivityIndicator size="large" color="#FF4757" style={{ marginTop: 40 }} />
      ) : data.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="trophy-outline" size={64} color="#3A3A52" />
          <Text style={styles.emptyTitle}>No players yet</Text>
          <Text style={styles.emptyText}>Play some games to see the leaderboard!</Text>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.user_id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={styles.colHeader}>Rank</Text>
              <Text style={[styles.colHeader, { flex: 1 }]}>Player</Text>
              <Text style={[styles.colHeader, { textAlign: 'right' }]}>Wins / Rate</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12,
  },
  title: { fontSize: 24, fontWeight: '800', color: '#fff' },
  authBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: 20, backgroundColor: '#FFA502' + '15', borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#FFA502' + '30', marginBottom: 12,
  },
  authText: { color: '#FFA502', fontSize: 13, fontWeight: '500' },
  list: { paddingHorizontal: 20, paddingBottom: 20 },
  listHeader: { flexDirection: 'row', paddingVertical: 8, marginBottom: 4 },
  colHeader: { color: '#636E82', fontSize: 12, fontWeight: '600', width: 50 },
  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#242440',
    borderRadius: 12, padding: 14, marginBottom: 8,
  },
  rowHighlight: { borderWidth: 1.5, borderColor: '#FF4757' },
  rankCol: { width: 40, alignItems: 'center' },
  rankText: { color: '#A0A0B8', fontSize: 16, fontWeight: '700' },
  playerCol: { flex: 1, marginLeft: 12 },
  playerName: { color: '#fff', fontSize: 15, fontWeight: '700' },
  playerGames: { color: '#636E82', fontSize: 12, marginTop: 2 },
  statsCol: { alignItems: 'flex-end' },
  winsText: { color: '#2ED573', fontSize: 18, fontWeight: '800' },
  winRateText: { color: '#636E82', fontSize: 11, marginTop: 2 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  emptyTitle: { color: '#636E82', fontSize: 18, fontWeight: '700', marginTop: 16 },
  emptyText: { color: '#4A4A5A', fontSize: 14, marginTop: 8 },
});
