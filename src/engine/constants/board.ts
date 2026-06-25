import type { PlayerColor } from '@/types/player'

// Track indices where each player enters the main track
export const ENTRY_SQUARE: Record<PlayerColor, number> = {
  red:    0,
  blue:   13,
  green:  26,
  yellow: 39,
}

// Track index just before each player's home column
export const HOME_ENTRY: Record<PlayerColor, number> = {
  red:    50,
  blue:   11,
  green:  24,
  yellow: 37,
}

// Star (safe) squares on the main track
export const SAFE_SQUARES = new Set([0, 8, 13, 21, 26, 34, 39, 47])

// Number of main-track squares each player traverses (entry → home column entry)
export const PLAYER_TRACK_STEPS = 51

// Home column length (does not include the final finished square)
export const HOME_COLUMN_LENGTH = 5

// Total path steps: 51 track + 5 home column = 56.
// newStep == 56 means finished; newStep > 56 means overshoot (illegal).
export const TOTAL_PATH_LENGTH = 56

// Player quadrant layout (determines board rendering position)
export const PLAYER_QUADRANT: Record<PlayerColor, 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'> = {
  blue:   'top-left',
  green:  'top-right',
  red:    'bottom-left',
  yellow: 'bottom-right',
}

// CSS color values per player
export const PLAYER_COLOR_CSS: Record<PlayerColor, string> = {
  red:    'var(--color-red)',
  blue:   'var(--color-blue)',
  green:  'var(--color-green)',
  yellow: 'var(--color-yellow)',
}
