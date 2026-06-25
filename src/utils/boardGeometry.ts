import { SAFE_SQUARES } from '@/engine/constants/board'

// Maps track index (0–51) to [row, col] on the 15×15 grid (0-indexed, top-left origin)
const TRACK_COORDS: [number, number][] = [
  // Red home side — row 6, moving right, then up col 6 (indices 0–12)
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 7], [0, 8],
  // Blue home side — col 8, moving down, then right row 6 (indices 13–25)
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  [7, 14], [8, 14],
  // Green home side — row 8, moving left, then down col 8 (indices 26–38)
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7], [14, 6],
  // Yellow home side — col 6, moving up, then left row 8 (indices 39–51)
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  [7, 0], [6, 0],
]

// Home column cells per player (index 0 = first square entered from track)
export const HOME_COLUMN_COORDS: Record<string, [number, number][]> = {
  red:    [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
  blue:   [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
  green:  [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
  yellow: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
}

export function trackIndexToCoord(index: number): [number, number] {
  const coord = TRACK_COORDS[index]
  if (!coord) throw new Error(`Invalid track index: ${index}`)
  return coord
}

export function coordToTrackIndex(row: number, col: number): number | null {
  const idx = TRACK_COORDS.findIndex(([r, c]) => r === row && c === col)
  return idx === -1 ? null : idx
}

export type CellType = 'track' | 'track-safe' | 'home-column' | 'home-base' | 'center' | 'blank'

export interface CellInfo {
  type: CellType
  trackIndex?: number
  color?: string
  homeColumnIndex?: number
}

export function getCellInfo(row: number, col: number): CellInfo {
  // Center finishing zone (3×3 minus home column endings)
  if (row === 7 && col === 7) return { type: 'center' }

  // Home base quadrants (6×6 corners, excluding the track border row/col)
  if (row <= 5 && col <= 5)  return { type: 'home-base', color: 'blue' }
  if (row <= 5 && col >= 9)  return { type: 'home-base', color: 'green' }
  if (row >= 9 && col <= 5)  return { type: 'home-base', color: 'red' }
  if (row >= 9 && col >= 9)  return { type: 'home-base', color: 'yellow' }

  // Home columns
  for (const [color, coords] of Object.entries(HOME_COLUMN_COORDS)) {
    const idx = coords.findIndex(([r, c]) => r === row && c === col)
    if (idx !== -1) return { type: 'home-column', color, homeColumnIndex: idx }
  }

  // Main track
  const trackIndex = coordToTrackIndex(row, col)
  if (trackIndex !== null) {
    const type: CellType = SAFE_SQUARES.has(trackIndex) ? 'track-safe' : 'track'
    return { type, trackIndex }
  }

  return { type: 'blank' }
}
