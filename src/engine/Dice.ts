import type { DiceState } from '@/types/game'

export interface DiceRollResult {
  value: number
  newConsecutiveSixes: number
}

export function rollDice(currentState: DiceState): DiceRollResult {
  const value = Math.floor(Math.random() * 6) + 1
  const newConsecutiveSixes = value === 6 ? currentState.consecutiveSixes + 1 : 0
  return { value, newConsecutiveSixes }
}

export function initialDiceState(): DiceState {
  return { currentRoll: null, consecutiveSixes: 0 }
}
