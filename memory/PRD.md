# Ludo Board Game - Product Requirements Document

## Overview
A real, fully-functional Ludo board game built with React Native Expo for iOS and Android. Supports 2-4 players with flexible human/AI configuration.

## Features Implemented
- **2-4 Player Support**: Flexible player count with Red, Green, Yellow, Blue colors
- **Local Multiplayer**: Pass & play on the same device
- **AI Opponents**: Smart AI with strategic priority-based decision making
- **Dice Rolling**: Animated dice with haptic feedback (react-native-reanimated)
- **Token Movement**: Pulsing animations for valid moves, visual tokens on board
- **Full Ludo Rules**: 
  - Roll 6 to enter the board
  - Capture opponents on non-safe cells (sends them back to home)
  - Extra turn on rolling 6
  - Three consecutive 6s = forfeit turn
  - Exact roll needed to finish
  - Safe spots at star positions and start cells
  - Home stretch exclusive to each player
- **Winner Detection**: Modal celebration with rankings
- **Game Reset**: Restart from game screen

## Screens
1. **Home Screen** (`/`) - LUDO title with colored letters, decorative dice, NEW GAME button
2. **Setup Screen** (`/setup`) - 4 player cards, Human/AI toggle, enable/disable players
3. **Game Screen** (`/game`) - Full Ludo board, dice roller, player indicators, message bar

## Architecture
- **Frontend Only**: Purely client-side game, no backend needed for game logic
- **Game Engine**: `useGameEngine` hook managing state with pure state transformers
- **Board**: 15x15 grid with absolute positioning, precomputed cell data
- **AI**: Priority-based: Capture > Finish > Enter Home Stretch > Bring Out > Safe Spot > Advance

## Tech Stack
- React Native / Expo SDK 54
- Expo Router (file-based routing)
- react-native-reanimated (animations)
- expo-haptics (tactile feedback)
- @expo/vector-icons (Ionicons)
- TypeScript

## File Structure
```
frontend/
  app/
    _layout.tsx       # Stack navigator
    index.tsx         # Home screen
    setup.tsx         # Game setup
    game.tsx          # Main game screen
  src/
    game/
      types.ts        # TypeScript types
      constants.ts    # Board layout data (52-cell path, home stretches, colors)
      engine.ts       # Game logic hook with AI
    components/
      LudoBoard.tsx   # Board rendering with cells and tokens
      DiceRoller.tsx  # Animated dice component
      WinnerModal.tsx # Victory celebration modal
```

## Future Enhancements
- Online multiplayer (WebSocket-based)
- Sound effects with audio files
- Game statistics & leaderboard
- Custom player names
- Undo last move
- Tournament mode
