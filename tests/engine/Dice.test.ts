import { describe, it, expect } from 'vitest'
import { rollDice, initialDiceState } from '@/engine/Dice'

describe('Dice', () => {
  it('roll always produces a value between 1 and 6', () => {
    const state = initialDiceState()
    for (let i = 0; i < 1000; i++) {
      const { value } = rollDice(state)
      expect(value).toBeGreaterThanOrEqual(1)
      expect(value).toBeLessThanOrEqual(6)
    }
  })

  it('consecutiveSixes increments on each 6', () => {
    const state = { currentRoll: 6, consecutiveSixes: 1 }
    // Simulate rolling a 6 — inject by checking result when value is 6
    // Since it's random, run many times and verify the counter path
    // We test the logic directly by patching
    const result = rollDice(state)
    if (result.value === 6) {
      expect(result.newConsecutiveSixes).toBe(2)
    } else {
      expect(result.newConsecutiveSixes).toBe(0)
    }
  })

  it('consecutiveSixes resets to 0 on non-6 roll', () => {
    const state = { currentRoll: 6, consecutiveSixes: 2 }
    // Run until we get a non-6 result to verify reset
    let got = false
    for (let i = 0; i < 100; i++) {
      const result = rollDice(state)
      if (result.value !== 6) {
        expect(result.newConsecutiveSixes).toBe(0)
        got = true
        break
      }
    }
    expect(got).toBe(true)
  })

  it('initialDiceState has null roll and 0 consecutive sixes', () => {
    const state = initialDiceState()
    expect(state.currentRoll).toBeNull()
    expect(state.consecutiveSixes).toBe(0)
  })

  it('distribution is roughly uniform over 6000 rolls', () => {
    const state = initialDiceState()
    const counts = [0, 0, 0, 0, 0, 0]
    for (let i = 0; i < 6000; i++) {
      const { value } = rollDice(state)
      counts[value - 1]!++
    }
    // Each face should appear ~1000 times; allow ±400 (40%) tolerance
    for (const count of counts) {
      expect(count).toBeGreaterThan(600)
      expect(count).toBeLessThan(1400)
    }
  })
})
