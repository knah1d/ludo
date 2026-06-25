import { describe, it, expect, vi } from 'vitest'
import { GameEngine } from '@/engine/GameEngine'
import { createInitialState } from '@/store/gameStore'
import type { GameState } from '@/types/game'

const config = {
  humanPlayers: ['red' as const, 'blue' as const, 'green' as const, 'yellow' as const],
  aiDifficulty: 'medium' as const,
}

function engineWith(overrides?: Partial<GameState>): GameEngine {
  return new GameEngine({ ...createInitialState(config), phase: 'rolling', ...overrides })
}

// Math.random value that produces a given die face: (face-1)/6 + tiny epsilon
function mockRoll(face: number): number {
  return (face - 1) / 6 + 0.001
}

describe('GameEngine', () => {
  it('rollDice with face=6 gives movable tokens and selecting phase', () => {
    vi.spyOn(Math, 'random').mockReturnValue(mockRoll(6))
    const engine = engineWith()
    const result = engine.rollDice()
    vi.restoreAllMocks()
    expect(result.state.dice.currentRoll).toBe(6)
    expect(result.state.movableTokenIds.length).toBeGreaterThan(0)
    expect(result.state.phase).toBe('selecting')
  })

  it('rollDice with face=1 (no movable tokens) advances to next player', () => {
    vi.spyOn(Math, 'random').mockReturnValue(mockRoll(1))
    const engine = engineWith()
    const result = engine.rollDice()
    vi.restoreAllMocks()
    expect(result.state.dice.currentRoll).toBe(1)
    expect(result.state.movableTokenIds).toHaveLength(0)
    expect(result.state.currentPlayer).toBe('blue')
  })

  it('3 consecutive sixes forfeits turn', () => {
    vi.spyOn(Math, 'random').mockReturnValue(mockRoll(6))
    const engine = engineWith({
      dice: { currentRoll: 6, consecutiveSixes: 2 },
    })
    const result = engine.rollDice()
    vi.restoreAllMocks()
    const forfeit = result.events.find((e) => e.type === 'FORFEIT_SIXES')
    expect(forfeit).toBeDefined()
    expect(result.state.currentPlayer).toBe('blue')
    expect(result.state.dice.consecutiveSixes).toBe(0)
  })

  it('endTurn grants bonus turn when roll was 6', () => {
    const state = createInitialState(config)
    const engine = new GameEngine({
      ...state,
      phase: 'checking',
      dice: { currentRoll: 6, consecutiveSixes: 1 },
    })
    const result = engine.endTurn()
    const bonus = result.events.find((e) => e.type === 'BONUS_TURN')
    expect(bonus).toBeDefined()
    expect(result.state.currentPlayer).toBe('red')
    expect(result.state.phase).toBe('rolling')
  })

  it('endTurn advances player when roll was not 6', () => {
    const state = createInitialState(config)
    const engine = new GameEngine({
      ...state,
      phase: 'checking',
      dice: { currentRoll: 3, consecutiveSixes: 0 },
    })
    const result = engine.endTurn()
    expect(result.state.currentPlayer).toBe('blue')
  })

  it('moveToken places token on track[0] for red entering', () => {
    vi.spyOn(Math, 'random').mockReturnValue(mockRoll(6))
    const engine = engineWith()
    engine.rollDice()
    vi.restoreAllMocks()

    const result = engine.moveToken('red-0')
    expect(result.state.tokens['red-0']!.position).toEqual({ type: 'track', trackIndex: 0 })
  })

  it('capture event is emitted when landing on enemy token', () => {
    const state = createInitialState(config)
    const blueToken = state.tokens['blue-0']!
    const modState: GameState = {
      ...state,
      phase: 'selecting',
      currentPlayer: 'red',
      dice: { currentRoll: 3, consecutiveSixes: 0 },
      movableTokenIds: ['red-0'],
      tokens: {
        ...state.tokens,
        'red-0': { ...state.tokens['red-0']!, position: { type: 'track', trackIndex: 0 } },
        'blue-0': { ...blueToken, position: { type: 'track', trackIndex: 3 } },
      },
    }
    const engine = new GameEngine(modState)
    const result = engine.moveToken('red-0')
    const captureEvent = result.events.find((e) => e.type === 'TOKEN_CAPTURED')
    expect(captureEvent).toBeDefined()
    // blue-0 should be back in home_base
    expect(result.state.tokens['blue-0']!.position.type).toBe('home_base')
  })
})
