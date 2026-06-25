import { describe, it, expect } from 'vitest'
import { canEnterTrack, canMove, isBlocked, isCapture, isPlayerFinished } from '@/engine/Rules'
import { createInitialState } from '@/store/gameStore'
import type { Token } from '@/types/player'

const config = { humanPlayers: ['red' as const], aiDifficulty: 'medium' as const }

function makeToken(overrides: Partial<Token>): Token {
  return {
    id: 'red-0',
    color: 'red',
    position: { type: 'home_base' },
    isFinished: false,
    ...overrides,
  }
}

describe('Rules', () => {
  it('canEnterTrack returns true only for roll 6', () => {
    expect(canEnterTrack(6)).toBe(true)
    for (let i = 1; i <= 5; i++) expect(canEnterTrack(i)).toBe(false)
  })

  it('home_base token cannot move without a 6', () => {
    const state = createInitialState(config)
    const token = state.tokens['red-0']!
    for (let roll = 1; roll <= 5; roll++) {
      expect(canMove(token, roll, state)).toBe(false)
    }
    expect(canMove(token, 6, state)).toBe(true)
  })

  it('finished token can never move', () => {
    const state = createInitialState(config)
    const token = makeToken({ isFinished: true, position: { type: 'finished' } })
    for (let roll = 1; roll <= 6; roll++) {
      expect(canMove(token, roll, state)).toBe(false)
    }
  })

  it('active token cannot overshoot home (must land exactly)', () => {
    const state = createInitialState(config)
    // home_column index 4 = step 55; roll 2 → step 57 > 56 (TOTAL_PATH_LENGTH) → blocked
    const token = makeToken({
      position: { type: 'home_column', color: 'red', columnIndex: 4 },
    })
    expect(canMove(token, 2, state)).toBe(false)
    // roll 1 → step 56 = TOTAL_PATH_LENGTH → valid (finishes)
    expect(canMove(token, 1, state)).toBe(true)
  })

  it('isCapture returns null on safe squares', () => {
    const state = createInitialState(config)
    const mover = makeToken({ color: 'red' })
    const dest = { type: 'track' as const, trackIndex: 8 }
    expect(isCapture(dest, mover, state)).toBeNull()
  })

  it('isCapture returns null on home column positions', () => {
    const state = createInitialState(config)
    const mover = makeToken({ color: 'red' })
    const dest = { type: 'home_column' as const, color: 'blue' as const, columnIndex: 2 }
    expect(isCapture(dest, mover, state)).toBeNull()
  })

  it('isCapture returns target when exactly 1 enemy on non-safe square', () => {
    const state = createInitialState(config)
    const blueToken = state.tokens['blue-0']!
    const modState = {
      ...state,
      tokens: {
        ...state.tokens,
        'blue-0': { ...blueToken, position: { type: 'track' as const, trackIndex: 1 } },
      },
    }
    const mover = makeToken({ color: 'red' })
    const dest = { type: 'track' as const, trackIndex: 1 }
    const result = isCapture(dest, mover, modState)
    expect(result).not.toBeNull()
    expect(result?.tokenId).toBe('blue-0')
  })

  it('isPlayerFinished returns false when tokens remain in home', () => {
    const state = createInitialState(config)
    expect(isPlayerFinished('red', state)).toBe(false)
  })
})
