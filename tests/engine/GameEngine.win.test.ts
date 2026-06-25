import { describe, it, expect, vi } from 'vitest'
import { GameEngine } from '@/engine/GameEngine'
import { createInitialState } from '@/store/gameStore'
import type { GameState, GameConfig } from '@/types/game'
import type { TokenId } from '@/types/player'

const config: GameConfig = {
  humanPlayers: ['red', 'blue', 'green', 'yellow'],
  aiDifficulty: 'medium',
}

function mockRoll(face: number) { return (face - 1) / 6 + 0.001 }

function stateWithRedFinishing(): GameState {
  const base = createInitialState(config)
  // Put red's first 3 tokens finished, and the 4th at home_column index 4 (one step from done)
  const tokens = { ...base.tokens }
  for (let i = 0; i < 3; i++) {
    const id = `red-${i}` as TokenId
    tokens[id] = { ...tokens[id]!, position: { type: 'finished' }, isFinished: true }
  }
  tokens['red-3'] = {
    ...tokens['red-3']!,
    position: { type: 'home_column', color: 'red', columnIndex: 4 },
    isFinished: false,
  }
  return {
    ...base,
    phase: 'selecting',
    currentPlayer: 'red',
    dice: { currentRoll: 1, consecutiveSixes: 0 },
    movableTokenIds: ['red-3'],
    tokens,
    capturedThisTurn: false,
  }
}

describe('GameEngine win conditions', () => {
  it('PLAYER_WON event is emitted when all 4 tokens finish', () => {
    const engine = new GameEngine(stateWithRedFinishing())
    const result = engine.moveToken('red-3')
    const wonEvent = result.events.find((e) => e.type === 'PLAYER_WON')
    expect(wonEvent).toBeDefined()
    expect(result.state.winners).toContain('red')
  })

  it('red is removed from turn order after winning', () => {
    const engine = new GameEngine(stateWithRedFinishing())
    engine.moveToken('red-3')
    engine.endTurn()
    const state = engine.getState()
    expect(state.turnOrder).not.toContain('red')
  })

  it('phase becomes gameover when all 4 players finish', () => {
    // Build state where all players have finished except red's last token
    const base = createInitialState(config)
    const tokens = { ...base.tokens }
    const colors = ['red', 'blue', 'green', 'yellow'] as const

    // Finish all tokens for everyone
    for (const color of colors) {
      for (let i = 0; i < 4; i++) {
        const id = `${color}-${i}` as TokenId
        tokens[id] = { ...tokens[id]!, position: { type: 'finished' }, isFinished: true }
      }
    }
    // Put red-3 back to one step from finish
    tokens['red-3'] = {
      ...tokens['red-3']!,
      position: { type: 'home_column', color: 'red', columnIndex: 4 },
      isFinished: false,
    }

    const state: GameState = {
      ...base,
      phase: 'selecting',
      currentPlayer: 'red',
      dice: { currentRoll: 1, consecutiveSixes: 0 },
      movableTokenIds: ['red-3'],
      tokens,
      // All others already won
      winners: ['blue', 'green', 'yellow'],
      turnOrder: ['red'],
      capturedThisTurn: false,
    }

    const engine = new GameEngine(state)
    const result = engine.moveToken('red-3')
    expect(result.state.phase).toBe('gameover')
  })

  it('consecutive sixes forfeit: FORFEIT_SIXES event fired', () => {
    vi.spyOn(Math, 'random').mockReturnValue(mockRoll(6))
    const base = createInitialState(config)
    const engine = new GameEngine({
      ...base,
      phase: 'rolling',
      dice: { currentRoll: 6, consecutiveSixes: 2 },
      capturedThisTurn: false,
    })
    const result = engine.rollDice()
    vi.restoreAllMocks()
    expect(result.events.some((e) => e.type === 'FORFEIT_SIXES')).toBe(true)
    expect(result.state.dice.consecutiveSixes).toBe(0)
    expect(result.state.currentPlayer).toBe('blue')
  })
})
