import { describe, it, expect } from 'vitest'
import { getPath, pathStepOf, isSafe, PLAYER_TRACK_STEPS, TOTAL_PATH_LENGTH } from '@/engine/Board'
import { ENTRY_SQUARE } from '@/engine/constants/board'

describe('Board', () => {
  it('getPath returns 56 positions for each player', () => {
    for (const color of ['red', 'blue', 'green', 'yellow'] as const) {
      expect(getPath(color)).toHaveLength(56)
    }
  })

  it('first step is the entry square', () => {
    for (const color of ['red', 'blue', 'green', 'yellow'] as const) {
      const path = getPath(color)
      expect(path[0]).toEqual({ type: 'track', trackIndex: ENTRY_SQUARE[color] })
    }
  })

  it('step 50 is the last main-track square', () => {
    for (const color of ['red', 'blue', 'green', 'yellow'] as const) {
      const path = getPath(color)
      expect(path[50]!.type).toBe('track')
    }
  })

  it('home column starts at step 51', () => {
    for (const color of ['red', 'blue', 'green', 'yellow'] as const) {
      const path = getPath(color)
      expect(path[51]).toEqual({ type: 'home_column', color, columnIndex: 0 })
      expect(path[55]).toEqual({ type: 'home_column', color, columnIndex: 4 })
    }
  })

  it('red path step 50 lands on HOME_ENTRY (track[50])', () => {
    const path = getPath('red')
    expect(path[50]).toEqual({ type: 'track', trackIndex: 50 })
  })

  it('blue path step 50 lands on HOME_ENTRY (track[11])', () => {
    // Blue entry=13; step 50 → (13+50)%52 = 63%52 = 11
    const path = getPath('blue')
    expect(path[50]).toEqual({ type: 'track', trackIndex: 11 })
  })

  it('track does not contain more than 51 steps', () => {
    const path = getPath('red')
    const trackSteps = path.filter((p) => p.type === 'track')
    expect(trackSteps).toHaveLength(PLAYER_TRACK_STEPS)
  })

  it('pathStepOf returns -1 for home_base', () => {
    expect(pathStepOf('red', { type: 'home_base' })).toBe(-1)
  })

  it('pathStepOf returns -1 for finished', () => {
    expect(pathStepOf('red', { type: 'finished' })).toBe(-1)
  })

  it('pathStepOf returns correct step for track position', () => {
    // Red entry=0; track[5] → step 5
    expect(pathStepOf('red', { type: 'track', trackIndex: 5 })).toBe(5)
    // Blue entry=13; track[0] → (0-13+52)%52 = 39
    expect(pathStepOf('blue', { type: 'track', trackIndex: 0 })).toBe(39)
  })

  it('pathStepOf returns correct step for home_column', () => {
    expect(pathStepOf('red', { type: 'home_column', color: 'red', columnIndex: 0 })).toBe(51)
    expect(pathStepOf('red', { type: 'home_column', color: 'red', columnIndex: 4 })).toBe(55)
  })

  it('isSafe returns true for home_column positions', () => {
    expect(isSafe({ type: 'home_column', color: 'red', columnIndex: 2 })).toBe(true)
  })

  it('isSafe returns true for safe track squares', () => {
    expect(isSafe({ type: 'track', trackIndex: 8 })).toBe(true)
  })

  it('isSafe returns false for non-safe track squares', () => {
    expect(isSafe({ type: 'track', trackIndex: 1 })).toBe(false)
  })
})
