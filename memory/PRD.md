# Ludo Board Game - Product Requirements Document

## Overview
A production-quality, real Ludo board game built with React Native Expo for iOS and Android, featuring Google Authentication, full backend integration with MongoDB, player profiles, leaderboard, and match history.

## Features Implemented

### Authentication (Emergent-managed Google Auth)
- Google Sign-in with Emergent Auth service
- Session token management with AsyncStorage
- Guest mode (play without signing in)
- Auto-login on app restart with stored token

### Game Features
- **2-4 Player Support**: Flexible player count with Red, Green, Yellow, Blue
- **Local Multiplayer**: Pass & play on same device
- **AI Opponents**: Smart AI with 6-level priority decision making (Capture > Finish > Home Stretch > Bring Out > Safe Spot > Advance)
- **Dice Rolling**: Animated dice with haptic feedback (react-native-reanimated)
- **Token Movement**: Pulsing animations for valid moves
- **Full Ludo Rules**: Roll 6 to enter, capture opponents, extra turns, three-6s forfeit, exact roll finish, safe spots
- **Match Saving**: Automatic match result saving to backend after each game
- **Quick Play Modes**: 1v1 vs AI, 4-player AI battle, custom setup

### Backend (FastAPI + MongoDB)
- **Auth Endpoints**: Session exchange, user info, logout
- **User Profiles**: Game stats (wins, losses, games played, tokens captured/lost, sixes rolled)
- **Leaderboard**: Global rankings by wins with win rate calculation
- **Match History**: Last 20 matches with duration, moves, players, and winner
- **Stats Tracking**: Automatic win/loss increment on match save

### UI/UX
- **Login Screen**: LUDO title with colored letters, Google sign-in, guest play option
- **Home Tab**: Welcome greeting, Play Ludo button, Quick Actions grid, How to Play rules
- **Leaderboard Tab**: Medal rankings, player stats, highlighted current user
- **Profile Tab**: User info, stats grid, detailed stats, match history link, logout
- **Game Screen**: Full 15x15 Ludo board, animated dice, player indicators, message bar
- **Setup Screen**: 4 player cards with Human/AI toggle, enable/disable
- **Match History**: Chronological list with WIN/LOSS badges, player details, duration

## Screens
1. `/` (index) - Login/Auth screen
2. `/(tabs)/` - Home tab with play options
3. `/(tabs)/leaderboard` - Global leaderboard
4. `/(tabs)/profile` - User profile & stats
5. `/setup` - Game setup
6. `/game` - Full game board
7. `/history` - Match history

## Architecture
```
Frontend (Expo Router + Tabs)
├── AuthContext (Google Auth + AsyncStorage)
├── API Utils (fetch with auth headers)
├── Game Engine (useGameEngine hook)
├── Board Components (LudoBoard, DiceRoller, WinnerModal)
└── Tab Navigation (Play, Leaderboard, Profile)

Backend (FastAPI + MongoDB)
├── Auth (session exchange, me, logout)
├── Users (profiles, stats)
├── Matches (save, history)
└── Leaderboard (rankings)
```

## Tech Stack
- React Native / Expo SDK 54
- Expo Router with Tab Navigation
- react-native-reanimated (animations)
- expo-haptics (tactile feedback)
- @expo/vector-icons (Ionicons)
- @react-native-async-storage/async-storage
- expo-web-browser (OAuth flow on mobile)
- FastAPI + Motor (async MongoDB driver)
- MongoDB (users, sessions, matches)
- TypeScript (full type coverage)

## API Endpoints
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/ | No | Health check |
| POST | /api/auth/session | No | Exchange session_id for token |
| GET | /api/auth/me | Yes | Get current user |
| POST | /api/auth/logout | Yes | Logout |
| GET | /api/profile | Yes | Get user profile |
| POST | /api/matches | Optional | Save match result |
| GET | /api/matches | Yes | Get match history |
| GET | /api/leaderboard | No | Get top players |

## Testing
- Backend: 12/12 tests passing (pytest)
- Frontend: 27/27 features verified (Playwright)
- Total: 100% pass rate

## Future Enhancements
- Online multiplayer (WebSocket/Firebase Realtime)
- Sound effects with audio files
- Custom player avatars/themes
- Tournament mode with brackets
- Push notifications for game invites
- In-app purchases for premium features
