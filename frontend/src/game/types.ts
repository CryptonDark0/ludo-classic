export type PlayerColor = 'red' | 'green' | 'blue' | 'yellow';

export interface TokenData {
  id: string;
  color: PlayerColor;
  position: number; // -1=home, 0-51=main path (relative), 52-57=home stretch, 58=finished
  index: number; // 0-3
}

export interface PlayerConfig {
  color: PlayerColor;
  name: string;
  isAI: boolean;
  enabled: boolean;
}

export interface PlayerData {
  color: PlayerColor;
  name: string;
  isAI: boolean;
  tokens: TokenData[];
}

export interface GameState {
  players: PlayerData[];
  currentPlayerIndex: number;
  diceValue: number | null;
  hasRolled: boolean;
  consecutiveSixes: number;
  winner: PlayerColor | null;
  message: string;
  validTokenIds: string[];
  rankings: PlayerColor[];
}
