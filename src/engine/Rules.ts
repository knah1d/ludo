import type { GameState } from '@/types/game'
import type { Token, TokenId, PlayerColor } from '@/types/player'
import type { Position } from '@/types/board'
import {
  pathStepOf, isSafe, stepToPosition,
  TOTAL_PATH_LENGTH,
} from './Board'

export function canEnterTrack(roll: number): boolean {
  return roll === 6
}

export function canMove(token: Token, roll: number, state: GameState): boolean {
  if (token.isFinished) return false

  if (token.position.type === 'home_base') {
    return canEnterTrack(roll)
  }

  const step = pathStepOf(token.color, token.position)
  if (step < 0) return false

  const newStep = step + roll

  // Overshoot: must land exactly on TOTAL_PATH_LENGTH (finish) or earlier
  if (newStep > TOTAL_PATH_LENGTH) return false

  // Landing exactly on finish is always valid
  if (newStep === TOTAL_PATH_LENGTH) return true

  const dest = stepToPosition(token.color, newStep)
  return !isBlocked(dest, token.color, state)
}

export function isBlocked(dest: Position, color: PlayerColor, state: GameState): boolean {
  if (dest.type === 'finished') return false
  const occupants = tokensAt(dest, state)
  return occupants.filter((t) => t.color === color).length >= 2
}

export interface CaptureTarget {
  tokenId: TokenId
}

export function isCapture(dest: Position, mover: Token, state: GameState): CaptureTarget | null {
  if (dest.type !== 'track') return null
  if (isSafe(dest)) return null

  const occupants = tokensAt(dest, state)
  const enemies = occupants.filter((t) => t.color !== mover.color)

  if (enemies.length === 1) {
    return { tokenId: enemies[0]!.id }
  }
  return null
}

export function isPlayerFinished(color: PlayerColor, state: GameState): boolean {
  return Object.values(state.tokens)
    .filter((t) => t.color === color)
    .every((t) => t.isFinished)
}

export function forfeitForConsecutiveSixes(count: number): boolean {
  return count >= 3
}

// ── helpers ────────────────────────────────────────────────────────────────

function tokensAt(pos: Position, state: GameState): Token[] {
  return Object.values(state.tokens).filter((t) => posEqual(t.position, pos))
}

function posEqual(a: Position, b: Position): boolean {
  if (a.type !== b.type) return false
  if (a.type === 'track')       return a.trackIndex === (b as typeof a).trackIndex
  if (a.type === 'home_column') return a.color === (b as typeof a).color && a.columnIndex === (b as typeof a).columnIndex
  return false
}
