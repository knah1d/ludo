import { describe, it, expect } from 'vitest'
import {
  trackIndexToCoord,
  coordToTrackIndex,
  getCellInfo,
  HOME_COLUMN_COORDS,
} from '@/utils/boardGeometry'
import { SAFE_SQUARES, ENTRY_SQUARE } from '@/engine/constants/board'

describe('boardGeometry', () => {
  it('all 52 track indices map to unique coordinates', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 52; i++) {
      const [r, c] = trackIndexToCoord(i)
      const key = `${r},${c}`
      expect(seen.has(key), `Duplicate coord at index ${i}: ${key}`).toBe(false)
      seen.add(key)
    }
    expect(seen.size).toBe(52)
  })

  it('coordToTrackIndex is the inverse of trackIndexToCoord', () => {
    for (let i = 0; i < 52; i++) {
      const [r, c] = trackIndexToCoord(i)
      expect(coordToTrackIndex(r, c)).toBe(i)
    }
  })

  it('safe squares are within track range', () => {
    for (const idx of SAFE_SQUARES) {
      expect(idx).toBeGreaterThanOrEqual(0)
      expect(idx).toBeLessThan(52)
    }
  })

  it('entry squares are valid track indices', () => {
    for (const idx of Object.values(ENTRY_SQUARE)) {
      expect(idx).toBeGreaterThanOrEqual(0)
      expect(idx).toBeLessThan(52)
    }
  })

  it('getCellInfo returns track-safe for safe square coords', () => {
    for (const idx of SAFE_SQUARES) {
      const [r, c] = trackIndexToCoord(idx)
      const info = getCellInfo(r, c)
      expect(info.type).toBe('track-safe')
    }
  })

  it('getCellInfo returns home-base for corner quadrants', () => {
    expect(getCellInfo(0, 0).type).toBe('home-base')
    expect(getCellInfo(0, 0).color).toBe('blue')
    expect(getCellInfo(0, 14).type).toBe('home-base')
    expect(getCellInfo(0, 14).color).toBe('green')
    expect(getCellInfo(14, 0).type).toBe('home-base')
    expect(getCellInfo(14, 0).color).toBe('red')
    expect(getCellInfo(14, 14).type).toBe('home-base')
    expect(getCellInfo(14, 14).color).toBe('yellow')
  })

  it('home column coords are all unique', () => {
    const all = Object.values(HOME_COLUMN_COORDS).flat()
    const keys = all.map(([r, c]) => `${r},${c}`)
    const unique = new Set(keys)
    expect(unique.size).toBe(keys.length)
  })

  it('center cell is type center', () => {
    expect(getCellInfo(7, 7).type).toBe('center')
  })
})
