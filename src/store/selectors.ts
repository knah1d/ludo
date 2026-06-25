import type { GameState } from '@/types/game'
import type { Token, TokenId, PlayerColor } from '@/types/player'
import type { Position } from '@/types/board'

function positionKey(pos: Position): string {
  switch (pos.type) {
    case 'home_base':   return `home_base:${pos.color ?? 'unknown'}`
    case 'track':       return `track:${pos.trackIndex}`
    case 'home_column': return `home_column:${pos.color}:${pos.columnIndex}`
    case 'finished':    return 'finished'
  }
}

/** Map from position key → tokens on that position */
export function boardOccupants(state: GameState): Map<string, Token[]> {
  const map = new Map<string, Token[]>()
  for (const token of Object.values(state.tokens)) {
    const key = positionKey(token.position)
    const existing = map.get(key) ?? []
    existing.push(token)
    map.set(key, existing)
  }
  return map
}

export function trackOccupants(state: GameState): Map<number, Token[]> {
  const map = new Map<number, Token[]>()
  for (const token of Object.values(state.tokens)) {
    if (token.position.type === 'track' && token.position.trackIndex !== undefined) {
      const idx = token.position.trackIndex
      const existing = map.get(idx) ?? []
      existing.push(token)
      map.set(idx, existing)
    }
  }
  return map
}

export function homeBaseTokens(state: GameState, color: PlayerColor): Token[] {
  return Object.values(state.tokens).filter(
    (t) => t.color === color && t.position.type === 'home_base',
  )
}

export function homeColumnTokens(state: GameState, color: PlayerColor): Map<number, Token[]> {
  const map = new Map<number, Token[]>()
  for (const token of Object.values(state.tokens)) {
    if (
      token.color === color &&
      token.position.type === 'home_column' &&
      token.position.columnIndex !== undefined
    ) {
      const idx = token.position.columnIndex
      const existing = map.get(idx) ?? []
      existing.push(token)
      map.set(idx, existing)
    }
  }
  return map
}

export function currentPlayerTokens(state: GameState): Token[] {
  return Object.values(state.tokens).filter((t) => t.color === state.currentPlayer)
}

export function movableTokenIds(state: GameState): TokenId[] {
  return state.movableTokenIds
}

export function isCurrentPlayerHuman(state: GameState): boolean {
  return state.players[state.currentPlayer].type === 'human'
}

export function hasWinner(state: GameState): boolean {
  return state.winners.length > 0
}

export function playerRankings(state: GameState): Array<{ color: PlayerColor; place: number }> {
  return state.winners.map((color, i) => ({ color, place: i + 1 }))
}
