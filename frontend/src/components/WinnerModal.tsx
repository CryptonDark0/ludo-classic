import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Dimensions } from 'react-native';
import { PlayerColor } from '../game/types';
import { PLAYER_COLORS } from '../game/constants';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  visible: boolean;
  winner: PlayerColor;
  rankings: PlayerColor[];
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export default function WinnerModal({ visible, winner, rankings, onPlayAgain, onGoHome }: Props) {
  const winnerColor = PLAYER_COLORS[winner];
  const winnerName = winner.charAt(0).toUpperCase() + winner.slice(1);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={[styles.trophyCircle, { backgroundColor: winnerColor.light }]}>
            <Ionicons name="trophy" size={48} color={winnerColor.primary} />
          </View>

          <Text style={styles.title}>Game Over!</Text>
          <Text style={[styles.winnerText, { color: winnerColor.primary }]}>
            {winnerName} Wins!
          </Text>

          {rankings.length > 1 && (
            <View style={styles.rankList}>
              {rankings.map((color, i) => (
                <View key={color} style={styles.rankRow}>
                  <Text style={styles.rankNum}>{i + 1}.</Text>
                  <View style={[styles.rankDot, { backgroundColor: PLAYER_COLORS[color].primary }]} />
                  <Text style={styles.rankName}>{color.charAt(0).toUpperCase() + color.slice(1)}</Text>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity
            testID="play-again-btn"
            style={[styles.btn, { backgroundColor: winnerColor.primary }]}
            onPress={onPlayAgain}
          >
            <Ionicons name="refresh" size={20} color="#fff" />
            <Text style={styles.btnText}>Play Again</Text>
          </TouchableOpacity>

          <TouchableOpacity testID="go-home-btn" style={styles.btnOutline} onPress={onGoHome}>
            <Text style={styles.btnOutlineText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center',
  },
  card: {
    width: Dimensions.get('window').width * 0.85,
    backgroundColor: '#fff', borderRadius: 24, padding: 32, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 12,
  },
  trophyCircle: {
    width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  title: { fontSize: 24, fontWeight: '700', color: '#2D3436', marginBottom: 4 },
  winnerText: { fontSize: 32, fontWeight: '800', marginBottom: 20 },
  rankList: { width: '100%', marginBottom: 24 },
  rankRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  rankNum: { fontSize: 16, fontWeight: '600', color: '#636E72', width: 28 },
  rankDot: { width: 14, height: 14, borderRadius: 7, marginRight: 10 },
  rankName: { fontSize: 16, fontWeight: '500', color: '#2D3436' },
  btn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 32, paddingVertical: 14, borderRadius: 50, marginBottom: 12,
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  btnOutline: { paddingVertical: 12, paddingHorizontal: 24 },
  btnOutlineText: { color: '#636E72', fontSize: 14, fontWeight: '600' },
});
