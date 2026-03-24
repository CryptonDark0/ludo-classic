import { PlayerColor } from './types';

// 52-cell main path on 15x15 grid [row, col]
export const MAIN_PATH: [number, number][] = [
  [6, 1],  [6, 2],  [6, 3],  [6, 4],  [6, 5],   // 0-4 (Red start area)
  [5, 6],  [4, 6],  [3, 6],  [2, 6],  [1, 6],  [0, 6],  // 5-10 (up)
  [0, 7],  [0, 8],                                         // 11-12 (right)
  [1, 8],  [2, 8],  [3, 8],  [4, 8],  [5, 8],             // 13-17 (Green start area)
  [6, 9],  [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],  // 18-23 (right)
  [7, 14], [8, 14],                                        // 24-25 (down)
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],             // 26-30 (Yellow start area)
  [9, 8],  [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],  // 31-36 (down)
  [14, 7], [14, 6],                                        // 37-38 (left)
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],             // 39-43 (Blue start area)
  [8, 5],  [8, 4],  [8, 3],  [8, 2],  [8, 1],  [8, 0],   // 44-49 (left)
  [7, 0],  [6, 0],                                         // 50-51 (up)
];

// Home stretches (6 cells each, leading toward center)
export const HOME_STRETCHES: Record<PlayerColor, [number, number][]> = {
  red:    [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6]],
  green:  [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]],
  yellow: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8]],
  blue:   [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7]],
};

// Global path index where each player starts
export const PLAYER_START_CELLS: Record<PlayerColor, number> = {
  red: 0, green: 13, yellow: 26, blue: 39,
};

// Home base token positions [row, col] for tokens waiting in home
export const HOME_BASE_POSITIONS: Record<PlayerColor, [number, number][]> = {
  red:    [[1.5, 1.5], [1.5, 3.5], [3.5, 1.5], [3.5, 3.5]],
  green:  [[1.5, 10.5], [1.5, 12.5], [3.5, 10.5], [3.5, 12.5]],
  yellow: [[10.5, 10.5], [10.5, 12.5], [12.5, 10.5], [12.5, 12.5]],
  blue:   [[10.5, 1.5], [10.5, 3.5], [12.5, 1.5], [12.5, 3.5]],
};

// Safe spots (global main path indices)
export const SAFE_SPOTS: number[] = [0, 8, 13, 21, 26, 34, 39, 47];

// UI colors for each player
export const PLAYER_COLORS: Record<PlayerColor, { primary: string; light: string; dark: string }> = {
  red:    { primary: '#FF4757', light: '#FFE2E4', dark: '#C41E3A' },
  green:  { primary: '#2ED573', light: '#DFF9E8', dark: '#26AF61' },
  yellow: { primary: '#FFA502', light: '#FFF3CD', dark: '#D98C00' },
  blue:   { primary: '#1E90FF', light: '#D6EAF8', dark: '#1873CC' },
};

export const PLAYER_ORDER: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

export const CENTER_POSITION: [number, number] = [7, 7];

// Build lookup: (row,col) -> global path index
const pathLookup = new Map<string, number>();
MAIN_PATH.forEach((pos, i) => pathLookup.set(`${pos[0]},${pos[1]}`, i));

// Build lookup: (row,col) -> home stretch color
const homeStretchLookup = new Map<string, PlayerColor>();
(Object.keys(HOME_STRETCHES) as PlayerColor[]).forEach(color => {
  HOME_STRETCHES[color].forEach(pos => homeStretchLookup.set(`${pos[0]},${pos[1]}`, color));
});

export interface BoardCellData {
  row: number;
  col: number;
  backgroundColor: string;
  isSafe: boolean;
  isStart: boolean;
  pathIndex: number;
  homeStretchColor: PlayerColor | null;
}

// Precompute all renderable cells in the cross area
export function computeBoardCells(): BoardCellData[] {
  const cells: BoardCellData[] = [];

  for (let row = 0; row < 15; row++) {
    for (let col = 0; col < 15; col++) {
      const inTopArm = row >= 0 && row <= 5 && col >= 6 && col <= 8;
      const inRightArm = row >= 6 && row <= 8 && col >= 9 && col <= 14;
      const inBottomArm = row >= 9 && row <= 14 && col >= 6 && col <= 8;
      const inLeftArm = row >= 6 && row <= 8 && col >= 0 && col <= 5;
      const inCenter = row >= 6 && row <= 8 && col >= 6 && col <= 8;

      if (!inTopArm && !inRightArm && !inBottomArm && !inLeftArm && !inCenter) continue;
      if (inCenter) continue; // rendered separately

      const key = `${row},${col}`;
      const pathIndex = pathLookup.get(key) ?? -1;
      const hsColor = homeStretchLookup.get(key) ?? null;

      let backgroundColor = '#FFFFFF';
      let isSafe = false;
      let isStart = false;

      if (hsColor) {
        backgroundColor = PLAYER_COLORS[hsColor].light;
      } else if (pathIndex >= 0) {
        const startMap: Record<number, PlayerColor> = { 0: 'red', 13: 'green', 26: 'yellow', 39: 'blue' };
        if (startMap[pathIndex]) {
          isStart = true;
          backgroundColor = PLAYER_COLORS[startMap[pathIndex]].primary;
        } else if (SAFE_SPOTS.includes(pathIndex)) {
          isSafe = true;
          backgroundColor = '#F0F0F0';
        }
      }

      cells.push({ row, col, backgroundColor, isSafe, isStart, pathIndex, homeStretchColor: hsColor });
    }
  }
  return cells;
}

export const BOARD_CELLS = computeBoardCells();
