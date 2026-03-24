import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/contexts/AuthContext';
import { PLAYER_COLORS } from '../../src/game/constants';

export default function ProfileTab() {
  const router = useRouter();
  const { user, isGuest, login, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <View style={styles.avatarLarge}>
            <Ionicons name="person-outline" size={48} color="#636E82" />
          </View>
          <Text style={styles.emptyTitle}>
            {isGuest ? 'Playing as Guest' : 'Not Signed In'}
          </Text>
          <Text style={styles.emptyText}>Sign in with Google to track your stats, view match history, and compete on the leaderboard!</Text>
          <TouchableOpacity testID="profile-login-btn" style={styles.signInBtn} onPress={login}>
            <Ionicons name="logo-google" size={20} color="#fff" />
            <Text style={styles.signInText}>Sign in with Google</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const stats = user.stats || { total_games: 0, wins: 0, losses: 0, tokens_captured: 0, tokens_lost: 0, sixes_rolled: 0 };
  const winRate = stats.total_games > 0 ? Math.round((stats.wins / stats.total_games) * 100) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          {user.picture ? (
            <Image source={{ uri: user.picture }} style={styles.profileAvatar} />
          ) : (
            <View style={[styles.profileAvatar, styles.avatarLarge]}>
              <Ionicons name="person" size={36} color="#636E82" />
            </View>
          )}
          <Text style={styles.profileName}>{user.name}</Text>
          <Text style={styles.profileEmail}>{user.email}</Text>
        </View>

        {/* Stats Grid */}
        <Text style={styles.sectionTitle}>Statistics</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statItem, { backgroundColor: '#2ED573' + '15' }]}>
            <Ionicons name="trophy" size={24} color="#2ED573" />
            <Text style={[styles.statValue, { color: '#2ED573' }]}>{stats.wins}</Text>
            <Text style={styles.statLabel}>Wins</Text>
          </View>
          <View style={[styles.statItem, { backgroundColor: '#FF4757' + '15' }]}>
            <Ionicons name="close-circle" size={24} color="#FF4757" />
            <Text style={[styles.statValue, { color: '#FF4757' }]}>{stats.losses}</Text>
            <Text style={styles.statLabel}>Losses</Text>
          </View>
          <View style={[styles.statItem, { backgroundColor: '#1E90FF' + '15' }]}>
            <Ionicons name="game-controller" size={24} color="#1E90FF" />
            <Text style={[styles.statValue, { color: '#1E90FF' }]}>{stats.total_games}</Text>
            <Text style={styles.statLabel}>Games</Text>
          </View>
          <View style={[styles.statItem, { backgroundColor: '#FFA502' + '15' }]}>
            <Ionicons name="analytics" size={24} color="#FFA502" />
            <Text style={[styles.statValue, { color: '#FFA502' }]}>{winRate}%</Text>
            <Text style={styles.statLabel}>Win Rate</Text>
          </View>
        </View>

        {/* Detailed Stats */}
        <View style={styles.detailCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Tokens Captured</Text>
            <Text style={styles.detailValue}>{stats.tokens_captured}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Tokens Lost</Text>
            <Text style={styles.detailValue}>{stats.tokens_lost}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Sixes Rolled</Text>
            <Text style={styles.detailValue}>{stats.sixes_rolled}</Text>
          </View>
        </View>

        {/* Actions */}
        <TouchableOpacity testID="view-history-btn" style={styles.menuBtn} onPress={() => router.push('/history')}>
          <Ionicons name="time-outline" size={22} color="#A0A0B8" />
          <Text style={styles.menuBtnText}>Match History</Text>
          <Ionicons name="chevron-forward" size={18} color="#636E82" />
        </TouchableOpacity>

        <TouchableOpacity testID="logout-btn" style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color="#FF4757" />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  avatarLarge: {
    width: 88, height: 88, borderRadius: 44, backgroundColor: '#2A2A42',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  emptyTitle: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 8 },
  emptyText: { color: '#A0A0B8', fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  signInBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#FF4757', paddingHorizontal: 32, paddingVertical: 14, borderRadius: 50,
  },
  signInText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  profileHeader: { alignItems: 'center', paddingTop: 24, paddingBottom: 28 },
  profileAvatar: { width: 80, height: 80, borderRadius: 40, marginBottom: 14, borderWidth: 3, borderColor: '#FF4757' },
  profileName: { color: '#fff', fontSize: 22, fontWeight: '800' },
  profileEmail: { color: '#A0A0B8', fontSize: 14, marginTop: 4 },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 14 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  statItem: {
    width: '48%', borderRadius: 16, padding: 18, alignItems: 'center', gap: 6,
    flexGrow: 1, flexShrink: 0, flexBasis: '45%',
  },
  statValue: { fontSize: 28, fontWeight: '900' },
  statLabel: { color: '#A0A0B8', fontSize: 12, fontWeight: '600' },
  detailCard: { backgroundColor: '#242440', borderRadius: 16, padding: 16, marginBottom: 24 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 },
  detailLabel: { color: '#A0A0B8', fontSize: 14 },
  detailValue: { color: '#fff', fontSize: 16, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#3A3A52' },
  menuBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#242440', borderRadius: 16, padding: 18, marginBottom: 12,
  },
  menuBtnText: { flex: 1, color: '#fff', fontSize: 15, fontWeight: '600' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 16, marginTop: 12,
  },
  logoutText: { color: '#FF4757', fontSize: 15, fontWeight: '700' },
});
