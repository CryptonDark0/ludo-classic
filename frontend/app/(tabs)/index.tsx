import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Dimensions, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/contexts/AuthContext';
import { PLAYER_COLORS } from '../../src/game/constants';

const { width } = Dimensions.get('window');

export default function HomeTab() {
  const router = useRouter();
  const { user, isGuest } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {user ? `Welcome, ${user.name?.split(' ')[0]}!` : 'Welcome, Player!'}
            </Text>
            <Text style={styles.subGreeting}>Ready to roll?</Text>
          </View>
          {user?.picture ? (
            <Image source={{ uri: user.picture }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={22} color="#636E82" />
            </View>
          )}
        </View>

        {/* Quick Stats (if authenticated) */}
        {user && user.stats && (
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: '#2ED573' + '20' }]}>
              <Text style={[styles.statValue, { color: '#2ED573' }]}>{user.stats.wins || 0}</Text>
              <Text style={styles.statLabel}>Wins</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#FF4757' + '20' }]}>
              <Text style={[styles.statValue, { color: '#FF4757' }]}>{user.stats.total_games || 0}</Text>
              <Text style={styles.statLabel}>Games</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#FFA502' + '20' }]}>
              <Text style={[styles.statValue, { color: '#FFA502' }]}>
                {user.stats.total_games > 0
                  ? Math.round((user.stats.wins / user.stats.total_games) * 100)
                  : 0}%
              </Text>
              <Text style={styles.statLabel}>Win Rate</Text>
            </View>
          </View>
        )}

        {/* Guest banner */}
        {isGuest && (
          <View style={styles.guestBanner}>
            <Ionicons name="information-circle" size={20} color="#FFA502" />
            <Text style={styles.guestText}>Playing as guest. Sign in to save your progress!</Text>
          </View>
        )}

        {/* Play Button */}
        <TouchableOpacity
          testID="play-now-btn"
          style={styles.playBtn}
          onPress={() => router.push('/setup')}
          activeOpacity={0.85}
        >
          <View style={styles.playBtnInner}>
            <View style={styles.playIconCircle}>
              <Ionicons name="play" size={32} color="#fff" />
            </View>
            <View>
              <Text style={styles.playBtnTitle}>PLAY LUDO</Text>
              <Text style={styles.playBtnSub}>2-4 players • Local & AI</Text>
            </View>
          </View>
          <Ionicons name="arrow-forward" size={24} color="#fff" />
        </TouchableOpacity>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            testID="quick-2p-btn"
            style={styles.actionCard}
            onPress={() => router.push({
              pathname: '/game',
              params: {
                config: JSON.stringify([
                  { color: 'red', name: user?.name?.split(' ')[0] || 'You', isAI: false, enabled: true },
                  { color: 'green', name: 'AI', isAI: true, enabled: true },
                ])
              }
            })}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#FF4757' + '20' }]}>
              <Ionicons name="flash" size={24} color="#FF4757" />
            </View>
            <Text style={styles.actionTitle}>Quick Play</Text>
            <Text style={styles.actionSub}>1v1 vs AI</Text>
          </TouchableOpacity>

          <TouchableOpacity
            testID="quick-4friends-btn"
            style={styles.actionCard}
            onPress={() => router.push({
              pathname: '/game',
              params: {
                config: JSON.stringify([
                  { color: 'red', name: 'Player 1', isAI: false, enabled: true },
                  { color: 'green', name: 'Player 2', isAI: false, enabled: true },
                  { color: 'yellow', name: 'Player 3', isAI: false, enabled: true },
                  { color: 'blue', name: 'Player 4', isAI: false, enabled: true },
                ])
              }
            })}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#2ED573' + '20' }]}>
              <Ionicons name="people" size={24} color="#2ED573" />
            </View>
            <Text style={styles.actionTitle}>4 Friends</Text>
            <Text style={styles.actionSub}>Local party</Text>
          </TouchableOpacity>

          <TouchableOpacity
            testID="quick-2friends-btn"
            style={styles.actionCard}
            onPress={() => router.push({
              pathname: '/game',
              params: {
                config: JSON.stringify([
                  { color: 'red', name: 'Player 1', isAI: false, enabled: true },
                  { color: 'green', name: 'Player 2', isAI: false, enabled: true },
                ])
              }
            })}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#1E90FF' + '20' }]}>
              <Ionicons name="person" size={24} color="#1E90FF" />
            </View>
            <Text style={styles.actionTitle}>2 Friends</Text>
            <Text style={styles.actionSub}>Pass & play</Text>
          </TouchableOpacity>

          <TouchableOpacity testID="custom-game-btn" style={styles.actionCard} onPress={() => router.push('/setup')}>
            <View style={[styles.actionIcon, { backgroundColor: '#FFA502' + '20' }]}>
              <Ionicons name="settings" size={24} color="#FFA502" />
            </View>
            <Text style={styles.actionTitle}>Custom</Text>
            <Text style={styles.actionSub}>Mix humans & AI</Text>
          </TouchableOpacity>
        </View>

        {/* Game Rules Card */}
        <View style={styles.rulesCard}>
          <View style={styles.rulesHeader}>
            <Ionicons name="book-outline" size={20} color="#FFA502" />
            <Text style={styles.rulesTitle}>How to Play</Text>
          </View>
          <Text style={styles.ruleItem}>🎲  Roll a 6 to bring tokens onto the board</Text>
          <Text style={styles.ruleItem}>🏃  Move tokens clockwise by dice value</Text>
          <Text style={styles.ruleItem}>⚔️  Land on opponents to capture them</Text>
          <Text style={styles.ruleItem}>⭐  Star spots & start are safe zones</Text>
          <Text style={styles.ruleItem}>🏠  Get all 4 tokens home to win!</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  scroll: { paddingHorizontal: 20, paddingBottom: 24 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 16, paddingBottom: 20,
  },
  greeting: { fontSize: 24, fontWeight: '800', color: '#fff' },
  subGreeting: { fontSize: 14, color: '#A0A0B8', marginTop: 4 },
  avatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: '#FF4757' },
  avatarPlaceholder: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#2A2A42',
    alignItems: 'center', justifyContent: 'center',
  },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: {
    flex: 1, borderRadius: 16, padding: 14, alignItems: 'center',
  },
  statValue: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 11, color: '#A0A0B8', fontWeight: '600', marginTop: 2 },
  guestBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#FFA502' + '15', borderRadius: 12, padding: 14, marginBottom: 20,
    borderWidth: 1, borderColor: '#FFA502' + '30',
  },
  guestText: { flex: 1, color: '#FFA502', fontSize: 13, fontWeight: '500' },
  playBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FF4757', borderRadius: 20, padding: 20, marginBottom: 28,
    shadowColor: '#FF4757', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 12,
  },
  playBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  playIconCircle: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center',
  },
  playBtnTitle: { color: '#fff', fontSize: 22, fontWeight: '900', letterSpacing: 2 },
  playBtnSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#fff', marginBottom: 14 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 28 },
  actionCard: {
    width: (width - 52) / 2, backgroundColor: '#242440', borderRadius: 16, padding: 18,
  },
  actionIcon: {
    width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  actionTitle: { color: '#fff', fontSize: 15, fontWeight: '700' },
  actionSub: { color: '#636E82', fontSize: 12, marginTop: 2 },
  rulesCard: {
    backgroundColor: '#242440', borderRadius: 16, padding: 20,
  },
  rulesHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  rulesTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  ruleItem: { color: '#A0A0B8', fontSize: 13, lineHeight: 24 },
});
