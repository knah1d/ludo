import type { PlayerColor } from '@/types/player'
import type { Position } from '@/types/board'
import {
  ENTRY_SQUARE,
  HOME_ENTRY,
  HOME_COLUMN_LENGTH,
  PLAYER_TRACK_STEPS,
  TOTAL_PATH_LENGTH,
  SAFE_SQUARES,
} from './constants/board'

const TRACK_LENGTH = 52   // total squares on the shared main track

/**
 * Returns the full 56-step path for a player as Position objects.
 *  Steps 0–50  → main track (51 squares)
 *  Steps 51–55 → home column (5 squares)
 *  Step  56    → finished  (not in this array; reached when newStep >= TOTAL_PATH_LENGTH)
 */
export function getPath(color: PlayerColor): Position[] {
  const path: Position[] = []
  const entry = ENTRY_SQUARE[color]

  for (let step = 0; step < TOTAL_PATH_LENGTH; step++) {
    if (step < PLAYER_TRACK_STEPS) {
      const trackIndex = (entry + step) % TRACK_LENGTH
      path.push({ type: 'track', trackIndex })
    } else {
      const columnIndex = step - PLAYER_TRACK_STEPS
      path.push({ type: 'home_column', color, columnIndex })
    }
  }

  return path   // 56 elements
}

/**
 * Returns the 0-based path step a token is currently at.
 * Returns -1 for home_base or finished.
 */
export function pathStepOf(color: PlayerColor, position: Position): number {
  if (position.type === 'home_base' || position.type === 'finished') return -1

  const entry = ENTRY_SQUARE[color]

  if (position.type === 'track' && position.trackIndex !== undefined) {
    return ((position.trackIndex - entry) + TRACK_LENGTH) % TRACK_LENGTH
  }

  if (position.type === 'home_column' && position.columnIndex !== undefined) {
    return PLAYER_TRACK_STEPS + position.columnIndex
  }

  return -1
}

/** Converts a path step number back into a Position. */
export function stepToPosition(color: PlayerColor, step: number): Position {
  if (step >= TOTAL_PATH_LENGTH) return { type: 'finished' }
  if (step >= PLAYER_TRACK_STEPS) {
    return { type: 'home_column', color, columnIndex: step - PLAYER_TRACK_STEPS }
  }
  const trackIndex = (ENTRY_SQUARE[color] + step) % TRACK_LENGTH
  return { type: 'track', trackIndex }
}

/** True if a position is safe from capture. */
export function isSafe(position: Position): boolean {
  if (position.type !== 'track') return true
  return position.trackIndex !== undefined && SAFE_SQUARES.has(position.trackIndex)
}

export { TRACK_LENGTH, HOME_COLUMN_LENGTH, PLAYER_TRACK_STEPS, TOTAL_PATH_LENGTH, SAFE_SQUARES, ENTRY_SQUARE, HOME_ENTRY }
