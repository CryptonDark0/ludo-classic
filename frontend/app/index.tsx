import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../src/contexts/AuthContext';
import { PLAYER_COLORS } from '../src/game/constants';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const { user, isLoading, isGuest, login, loginAsGuest } = useAuth();

  useEffect(() => {
    if (!isLoading && (user || isGuest)) {
      router.replace('/(tabs)');
    }
  }, [user, isGuest, isLoading]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <View style={styles.titleRow}>
            <Text style={[styles.letter, { color: PLAYER_COLORS.red.primary }]}>L</Text>
            <Text style={[styles.letter, { color: PLAYER_COLORS.green.primary }]}>U</Text>
            <Text style={[styles.letter, { color: PLAYER_COLORS.blue.primary }]}>D</Text>
            <Text style={[styles.letter, { color: PLAYER_COLORS.yellow.primary }]}>O</Text>
          </View>
          <ActivityIndicator size="large" color="#FF4757" style={{ marginTop: 24 }} />
        </View>
      </SafeAreaView>
    );
  }

  if (user || isGuest) return null;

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
          <View style={[styles.decorDice, { transform: [{ rotate: '-12deg' }] }]}>
            {[0, 1, 2, 3, 4, 5].map(i => (
              <View key={i} style={[styles.diceDot, {
                top: 12 + Math.floor(i / 2) * 18,
                left: i % 2 === 0 ? 10 : 38,
              }]} />
            ))}
          </View>
          <View style={[styles.decorDice, { width: 55, height: 55, transform: [{ rotate: '8deg' }], marginTop: -16 }]}>
            {[0, 1, 2, 3, 4].map(i => (
              <View key={i} style={[styles.diceDot, { width: 7, height: 7, borderRadius: 3.5,
                top: i === 2 ? 22 : i < 2 ? 8 : 36,
                left: i === 0 || i === 3 ? 8 : i === 2 ? 22 : 36,
              }]} />
            ))}
          </View>
        </View>

        {/* Color dots */}
        <View style={styles.dotsRow}>
          {(['red', 'green', 'blue', 'yellow'] as const).map(c => (
            <View key={c} style={[styles.colorDot, { backgroundColor: PLAYER_COLORS[c].primary }]} />
          ))}
        </View>

        {/* Sign in with Google */}
        <TouchableOpacity testID="google-login-btn" style={styles.googleBtn} onPress={login} activeOpacity={0.85}>
          <Ionicons name="logo-google" size={22} color="#fff" />
          <Text style={styles.googleBtnText}>Sign in with Google</Text>
        </TouchableOpacity>

        {/* Play as Guest */}
        <TouchableOpacity testID="guest-play-btn" style={styles.guestBtn} onPress={loginAsGuest} activeOpacity={0.85}>
          <Ionicons name="game-controller-outline" size={20} color="#FF4757" />
          <Text style={styles.guestBtnText}>Play as Guest</Text>
        </TouchableOpacity>

        <Text style={styles.guestNote}>Sign in to save stats, view leaderboard & match history</Text>
      </View>

      <Text style={styles.footer}>Made with Emergent</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  titleBlock: { alignItems: 'center', marginBottom: 32 },
  titleRow: { flexDirection: 'row', gap: 4, marginBottom: 8 },
  letter: { fontSize: 64, fontWeight: '900', letterSpacing: -2 },
  subtitle: { fontSize: 18, color: '#A0A0B8', fontWeight: '500', letterSpacing: 2 },
  diceRow: { flexDirection: 'row', gap: 20, alignItems: 'center', marginBottom: 32 },
  decorDice: {
    width: 65, height: 65, backgroundColor: '#fff', borderRadius: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 8,
    position: 'relative',
  },
  diceDot: {
    position: 'absolute', width: 9, height: 9, borderRadius: 4.5, backgroundColor: '#2D3436',
  },
  dotsRow: { flexDirection: 'row', gap: 16, marginBottom: 48 },
  colorDot: { width: 12, height: 12, borderRadius: 6 },
  googleBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#FF4757', paddingHorizontal: 36, paddingVertical: 16,
    borderRadius: 50, width: width * 0.78, justifyContent: 'center',
    shadowColor: '#FF4757', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 10,
    marginBottom: 16,
  },
  googleBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  guestBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#242440', paddingHorizontal: 36, paddingVertical: 14,
    borderRadius: 50, width: width * 0.78, justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#FF4757',
    marginBottom: 20,
  },
  guestBtnText: { color: '#FF4757', fontSize: 16, fontWeight: '700' },
  guestNote: { color: '#636E82', fontSize: 12, textAlign: 'center', lineHeight: 18 },
  footer: { color: '#3A3A52', textAlign: 'center', paddingBottom: 20, fontSize: 12 },
});
