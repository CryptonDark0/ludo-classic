import AsyncStorage from '@react-native-async-storage/async-storage';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export async function apiCall(endpoint: string, options: RequestInit = {}) {
  const token = await AsyncStorage.getItem('session_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${BACKEND_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`API error ${response.status}: ${errorText}`);
  }

  return response.json();
}

export async function saveMatch(matchData: {
  players: Array<{ user_id?: string; name: string; color: string; is_ai: boolean; finished_position: number }>;
  winner_color: string;
  total_moves: number;
  duration_seconds: number;
}) {
  try {
    return await apiCall('/api/matches', {
      method: 'POST',
      body: JSON.stringify(matchData),
    });
  } catch (e) {
    console.log('Failed to save match:', e);
    return null;
  }
}

export async function fetchLeaderboard() {
  return apiCall('/api/leaderboard');
}

export async function fetchMatchHistory() {
  return apiCall('/api/matches');
}

export async function fetchProfile() {
  return apiCall('/api/profile');
}
