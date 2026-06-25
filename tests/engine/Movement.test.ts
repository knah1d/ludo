import { describe, it, expect } from 'vitest'
import { resolve } from '@/engine/Movement'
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

describe('Movement.resolve', () => {
  it('entering track from home places token on entry square', () => {
    const state = createInitialState(config)
    const token = makeToken({})
    const result = resolve(token, 6, state)
    expect(result.from.type).toBe('home_base')
    expect(result.to).toEqual({ type: 'track', trackIndex: 0 })
    expect(result.isFinished).toBe(false)
  })

  it('advancing on track increases track index correctly', () => {
    const state = createInitialState(config)
    const token = makeToken({ position: { type: 'track', trackIndex: 5 } })
    const result = resolve(token, 3, state)
    expect(result.to).toEqual({ type: 'track', trackIndex: 8 })
  })

  it('token at step 48 (track[48]) with roll 3 enters home column', () => {
    const state = createInitialState(config)
    // Red step 48 = track[48]; step+3=51 → home_column[0]
    const token = makeToken({ position: { type: 'track', trackIndex: 48 } })
    const result = resolve(token, 3, state)
    expect(result.to).toEqual({ type: 'home_column', color: 'red', columnIndex: 0 })
  })

  it('track wraps around correctly: blue at track[0], roll 3', () => {
    const state = createInitialState(config)
    // Blue entry=13; track[0] is step 39 for blue; step 39+3=42 → track[(13+42)%52] = track[55%52] = track[3]
    const token = { ...makeToken({ position: { type: 'track' as const, trackIndex: 0 } }), id: 'blue-0' as const, color: 'blue' as const }
    const result = resolve(token, 3, state)
    expect(result.to).toEqual({ type: 'track', trackIndex: 3 })
  })

  it('marks isFinished when rolling into finish (step 56)', () => {
    const state = createInitialState(config)
    // step 55 = home_column index 4; roll 1 → step 56 = TOTAL_PATH_LENGTH → finished
    const token = makeToken({
      position: { type: 'home_column', color: 'red', columnIndex: 4 },
    })
    const result = resolve(token, 1, state)
    expect(result.isFinished).toBe(true)
    expect(result.to.type).toBe('finished')
  })

  it('detects capture when enemy token is at destination', () => {
    const state = createInitialState(config)
    const blueToken = state.tokens['blue-0']!
    const modState = {
      ...state,
      tokens: {
        ...state.tokens,
        'blue-0': { ...blueToken, position: { type: 'track' as const, trackIndex: 3 } },
      },
    }
    // Red at track[0], roll 3 → lands on track[3] where blue-0 sits
    const token = makeToken({ position: { type: 'track', trackIndex: 0 } })
    const result = resolve(token, 3, modState)
    expect(result.capturedTokenId).toBe('blue-0')
  })
})
