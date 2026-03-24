import { useState, useCallback, useEffect, useRef } from 'react';
import { PlayerColor, TokenData, PlayerData, GameState, PlayerConfig } from './types';
import { MAIN_PATH, PLAYER_START_CELLS, SAFE_SPOTS, HOME_STRETCHES, CENTER_POSITION } from './constants';

function createTokens(color: PlayerColor): TokenData[] {
  return [0, 1, 2, 3].map(i => ({ id: `${color}-${i}`, color, position: -1, index: i }));
}

function initState(configs: PlayerConfig[]): GameState {
  const players = configs.filter(c => c.enabled).map(c => ({
    color: c.color, name: c.name, isAI: c.isAI, tokens: createTokens(c.color),
  }));
  return {
    players, currentPlayerIndex: 0, diceValue: null, hasRolled: false,
    consecutiveSixes: 0, winner: null, validTokenIds: [], rankings: [],
    message: `${players[0].name}'s turn - Roll the dice!`,
  };
}

function toGlobal(relPos: number, color: PlayerColor): number {
  return (PLAYER_START_CELLS[color] + relPos) % 52;
}

export function getTokenGridPos(token: TokenData): [number, number] {
  if (token.position === -1) return [-1, -1];
  if (token.position >= 58) return CENTER_POSITION;
  if (token.position >= 52) return HOME_STRETCHES[token.color][token.position - 52];
  return MAIN_PATH[toGlobal(token.position, token.color)];
}

function getValidTokens(player: PlayerData, dice: number): string[] {
  const ids: string[] = [];
  for (const t of player.tokens) {
    if (t.position >= 58) continue;
    if (t.position === -1) { if (dice === 6) ids.push(t.id); }
    else if (t.position + dice <= 58) ids.push(t.id);
  }
  return ids;
}

function deepClonePlayers(players: PlayerData[]): PlayerData[] {
  return players.map(p => ({ ...p, tokens: p.tokens.map(t => ({ ...t })) }));
}

function nextTurn(st: GameState): GameState {
  let next = (st.currentPlayerIndex + 1) % st.players.length;
  let tries = 0;
  while (tries < st.players.length) {
    if (!st.players[next].tokens.every(t => t.position >= 58)) break;
    next = (next + 1) % st.players.length;
    tries++;
  }
  if (tries >= st.players.length) return { ...st, winner: st.rankings[0] || st.players[0].color };
  return {
    ...st, currentPlayerIndex: next, diceValue: null, hasRolled: false,
    consecutiveSixes: 0, validTokenIds: [],
    message: `${st.players[next].name}'s turn - Roll the dice!`,
  };
}

function executeMove(tokenId: string, dice: number, st: GameState): GameState {
  const ns = { ...st };
  const players = deepClonePlayers(ns.players);
  ns.players = players;
  const pi = ns.currentPlayerIndex;
  const player = players[pi];
  const token = player.tokens.find(t => t.id === tokenId);
  if (!token) return st;

  let captured = false;

  if (token.position === -1) {
    token.position = 0;
  } else {
    token.position += dice;
  }

  if (token.position >= 58) token.position = 58;

  // Check captures on main path
  if (token.position >= 0 && token.position <= 51) {
    const gp = toGlobal(token.position, player.color);
    if (!SAFE_SPOTS.includes(gp)) {
      for (let i = 0; i < players.length; i++) {
        if (i === pi) continue;
        for (const ot of players[i].tokens) {
          if (ot.position >= 0 && ot.position <= 51) {
            if (toGlobal(ot.position, players[i].color) === gp) {
              ot.position = -1;
              captured = true;
            }
          }
        }
      }
    }
  }

  // Check if player finished all tokens
  const allDone = player.tokens.every(t => t.position >= 58);
  if (allDone) {
    const rankings = [...ns.rankings, player.color];
    const unfinished = players.filter(p => !p.tokens.every(t => t.position >= 58));
    if (unfinished.length <= 1) {
      if (unfinished.length === 1) rankings.push(unfinished[0].color);
      return { ...ns, rankings, winner: rankings[0], message: `${player.name} wins! 🏆`, hasRolled: false, validTokenIds: [] };
    }
    ns.rankings = rankings;
    ns.message = `${player.name} finished! Game continues.`;
  }

  // Extra turn on 6
  if (dice === 6 && !allDone) {
    const sixes = ns.consecutiveSixes + 1;
    if (sixes >= 3) {
      ns.message = 'Three 6s! Turn forfeited.';
      return nextTurn({ ...ns, consecutiveSixes: 0 });
    }
    return {
      ...ns, consecutiveSixes: sixes, diceValue: null, hasRolled: false, validTokenIds: [],
      message: captured ? `${player.name} captured! Roll again!` : `${player.name} rolled 6! Roll again!`,
    };
  }

  if (captured) ns.message = `${player.name} captured a token!`;
  return nextTurn(ns);
}

// AI move selection
function pickAIMove(player: PlayerData, dice: number, allPlayers: PlayerData[]): string | null {
  const valid = player.tokens.filter(t => {
    if (t.position >= 58) return false;
    if (t.position === -1) return dice === 6;
    return t.position + dice <= 58;
  });
  if (valid.length === 0) return null;

  // Priority 1: Capture
  for (const t of valid) {
    const np = t.position === -1 ? 0 : t.position + dice;
    if (np <= 51) {
      const gp = toGlobal(np, player.color);
      if (!SAFE_SPOTS.includes(gp)) {
        const canCap = allPlayers.some(p => p.color !== player.color &&
          p.tokens.some(ot => ot.position >= 0 && ot.position <= 51 && toGlobal(ot.position, ot.color) === gp));
        if (canCap) return t.id;
      }
    }
  }

  // Priority 2: Finish a token
  for (const t of valid) {
    if (t.position >= 0 && t.position + dice === 58) return t.id;
  }

  // Priority 3: Enter home stretch
  for (const t of valid) {
    if (t.position >= 0 && t.position <= 51 && t.position + dice >= 52) return t.id;
  }

  // Priority 4: Bring token out on 6
  if (dice === 6) {
    const home = valid.find(t => t.position === -1);
    if (home) return home.id;
  }

  // Priority 5: Move to safe spot
  for (const t of valid) {
    if (t.position >= 0 && t.position <= 51) {
      const np = t.position + dice;
      if (np <= 51 && SAFE_SPOTS.includes(toGlobal(np, player.color))) return t.id;
    }
  }

  // Priority 6: Most advanced token
  const sorted = [...valid].sort((a, b) => b.position - a.position);
  return sorted[0].id;
}

export function useGameEngine(configs: PlayerConfig[]) {
  const [state, setState] = useState<GameState>(() => initState(configs));

  const rollDice = useCallback((): number => {
    const value = Math.floor(Math.random() * 6) + 1;
    setState(prev => {
      if (prev.hasRolled || prev.winner) return prev;
      const player = prev.players[prev.currentPlayerIndex];
      const validIds = getValidTokens(player, value);
      return {
        ...prev, diceValue: value, hasRolled: true, validTokenIds: validIds,
        message: validIds.length === 0
          ? `${player.name} rolled ${value}. No moves!`
          : validIds.length > 1
            ? `${player.name} rolled ${value}. Pick a token!`
            : `${player.name} rolled ${value}`,
      };
    });
    return value;
  }, []);

  const selectToken = useCallback((tokenId: string) => {
    setState(prev => {
      if (!prev.hasRolled || !prev.diceValue || prev.winner) return prev;
      if (!prev.validTokenIds.includes(tokenId)) return prev;
      return executeMove(tokenId, prev.diceValue, prev);
    });
  }, []);

  // Auto-advance when no valid moves
  useEffect(() => {
    if (state.hasRolled && state.validTokenIds.length === 0 && !state.winner && state.diceValue !== null) {
      const t = setTimeout(() => setState(prev => {
        if (prev.hasRolled && prev.validTokenIds.length === 0 && !prev.winner) return nextTurn(prev);
        return prev;
      }), 1500);
      return () => clearTimeout(t);
    }
  }, [state.hasRolled, state.validTokenIds.length, state.winner, state.diceValue]);

  // Auto-move single valid token for humans
  useEffect(() => {
    if (state.hasRolled && state.validTokenIds.length === 1 && !state.winner && state.diceValue !== null) {
      const player = state.players[state.currentPlayerIndex];
      if (!player.isAI) {
        const t = setTimeout(() => setState(prev => {
          if (prev.validTokenIds.length === 1 && prev.diceValue) {
            return executeMove(prev.validTokenIds[0], prev.diceValue, prev);
          }
          return prev;
        }), 800);
        return () => clearTimeout(t);
      }
    }
  }, [state.hasRolled, state.validTokenIds, state.winner, state.diceValue, state.currentPlayerIndex]);

  // AI turns
  useEffect(() => {
    const player = state.players[state.currentPlayerIndex];
    if (!player || !player.isAI || state.winner) return;

    if (!state.hasRolled) {
      const t = setTimeout(() => rollDice(), 1000);
      return () => clearTimeout(t);
    }

    if (state.validTokenIds.length > 0 && state.diceValue) {
      const t = setTimeout(() => setState(prev => {
        const p = prev.players[prev.currentPlayerIndex];
        if (!p.isAI || prev.validTokenIds.length === 0 || !prev.diceValue) return prev;
        const moveId = pickAIMove(p, prev.diceValue, prev.players);
        if (moveId) return executeMove(moveId, prev.diceValue, prev);
        return nextTurn(prev);
      }), 900);
      return () => clearTimeout(t);
    }
  }, [state.currentPlayerIndex, state.hasRolled, state.validTokenIds, state.winner, state.diceValue, rollDice]);

  const resetGame = useCallback(() => setState(initState(configs)), [configs]);

  return { state, rollDice, selectToken, resetGame };
}
