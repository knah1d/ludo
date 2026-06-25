import { describe, it, expect } from 'vitest'
import { createInitialState } from '@/store/gameStore'
import {
  boardOccupants,
  homeBaseTokens,
  trackOccupants,
  currentPlayerTokens,
  isCurrentPlayerHuman,
  hasWinner,
} from '@/store/selectors'

const config = { humanPlayers: ['red' as const, 'blue' as const, 'green' as const, 'yellow' as const], aiDifficulty: 'medium' as const }

describe('selectors', () => {
  it('initial state has 4 tokens per player in home_base', () => {
    const state = createInitialState(config)
    for (const color of ['red', 'blue', 'green', 'yellow'] as const) {
      const tokens = homeBaseTokens(state, color)
      expect(tokens).toHaveLength(4)
      expect(tokens.every((t) => t.position.type === 'home_base')).toBe(true)
    }
  })

  it('boardOccupants has 16 tokens total at start', () => {
    const state = createInitialState(config)
    const occ = boardOccupants(state)
    const total = Array.from(occ.values()).reduce((sum, arr) => sum + arr.length, 0)
    expect(total).toBe(16)
  })

  it('trackOccupants is empty at start', () => {
    const state = createInitialState(config)
    expect(trackOccupants(state).size).toBe(0)
  })

  it('currentPlayerTokens returns 4 tokens for red initially', () => {
    const state = createInitialState(config)
    expect(currentPlayerTokens(state)).toHaveLength(4)
    expect(currentPlayerTokens(state).every((t) => t.color === 'red')).toBe(true)
  })

  it('isCurrentPlayerHuman is true when player is human', () => {
    const state = createInitialState(config)
    expect(isCurrentPlayerHuman(state)).toBe(true)
  })

  it('hasWinner is false at start', () => {
    const state = createInitialState(config)
    expect(hasWinner(state)).toBe(false)
  })
})
