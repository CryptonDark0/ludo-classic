import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export interface User {
  user_id: string;
  email: string;
  name: string;
  picture: string;
  stats: {
    total_games: number;
    wins: number;
    losses: number;
    tokens_captured: number;
    tokens_lost: number;
    sixes_rolled: number;
  };
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isGuest: boolean;
  sessionToken: string | null;
  login: () => Promise<void>;
  loginAsGuest: () => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const hasProcessedCallback = useRef(false);

  const exchangeSession = useCallback(async (sessionId: string) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/auth/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId }),
      });
      if (response.ok) {
        const data = await response.json();
        await AsyncStorage.setItem('session_token', data.session_token);
        setSessionToken(data.session_token);
        setUser(data.user);
        setIsGuest(false);
        return true;
      }
    } catch (e) {
      console.log('Session exchange error:', e);
    }
    return false;
  }, []);

  // Check auth on mount
  useEffect(() => {
    const init = async () => {
      // Check for web auth callback first
      // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const hash = window.location.hash;
        if (hash.includes('session_id=') && !hasProcessedCallback.current) {
          hasProcessedCallback.current = true;
          const sessionId = hash.split('session_id=')[1]?.split('&')[0];
          if (sessionId) {
            await exchangeSession(sessionId);
            window.history.replaceState(null, '', window.location.pathname);
            setIsLoading(false);
            return;
          }
        }
      }

      // Check stored token
      try {
        const storedToken = await AsyncStorage.getItem('session_token');
        if (storedToken) {
          setSessionToken(storedToken);
          const response = await fetch(`${BACKEND_URL}/api/auth/me`, {
            headers: { Authorization: `Bearer ${storedToken}` },
          });
          if (response.ok) {
            const userData = await response.json();
            setUser(userData);
          } else {
            await AsyncStorage.removeItem('session_token');
            setSessionToken(null);
          }
        }
      } catch (e) {
        console.log('Auth check error:', e);
      }
      setIsLoading(false);
    };
    init();
  }, [exchangeSession]);

  const login = useCallback(async () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
      const redirectUrl = window.location.origin + '/';
      window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
    } else {
      const redirectUri = Linking.createURL('/');
      const authUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUri)}`;
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
      if (result.type === 'success' && result.url) {
        const sessionId = result.url.split('session_id=')[1]?.split('&')[0];
        if (sessionId) {
          await exchangeSession(sessionId);
        }
      }
    }
  }, [exchangeSession]);

  const loginAsGuest = useCallback(() => {
    setIsGuest(true);
    setIsLoading(false);
  }, []);

  const logout = useCallback(async () => {
    try {
      if (sessionToken) {
        await fetch(`${BACKEND_URL}/api/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${sessionToken}` },
        });
      }
    } catch (e) {
      // Ignore errors during logout
    }
    await AsyncStorage.removeItem('session_token');
    setUser(null);
    setSessionToken(null);
    setIsGuest(false);
  }, [sessionToken]);

  const refreshUser = useCallback(async () => {
    if (!sessionToken) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      if (response.ok) setUser(await response.json());
    } catch (e) {
      // Ignore
    }
  }, [sessionToken]);

  return (
    <AuthContext.Provider value={{ user, isLoading, isGuest, sessionToken, login, loginAsGuest, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
