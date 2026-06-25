import { describe, it, expectTypeOf } from 'vitest'
import type { PlayerColor, TokenId, Player, Token } from '@/types/player'
import type { Position, ResolvedMove } from '@/types/board'
import type { GameState, GamePhase, GameEvent, GameConfig } from '@/types/game'

describe('Type smoke tests', () => {
  it('PlayerColor is a union of four strings', () => {
    expectTypeOf<PlayerColor>().toEqualTypeOf<'red' | 'blue' | 'green' | 'yellow'>()
  })

  it('TokenId covers all 16 tokens', () => {
    const ids: TokenId[] = [
      'red-0', 'red-1', 'red-2', 'red-3',
      'blue-0', 'blue-1', 'blue-2', 'blue-3',
      'green-0', 'green-1', 'green-2', 'green-3',
      'yellow-0', 'yellow-1', 'yellow-2', 'yellow-3',
    ]
    expect(ids).toHaveLength(16)
  })

  it('GamePhase covers all states', () => {
    expectTypeOf<GamePhase>().toEqualTypeOf<
      'setup' | 'rolling' | 'selecting' | 'animating' | 'checking' | 'gameover'
    >()
  })

  it('Position type is structurally correct', () => {
    const pos: Position = { type: 'track', trackIndex: 5 }
    expect(pos.type).toBe('track')
  })

  it('GameEvent discriminated union is exhaustive', () => {
    const event: GameEvent = { type: 'DICE_ROLLED', roll: 6 }
    expect(event.type).toBe('DICE_ROLLED')
  })

  it('GameState has all required fields', () => {
    expectTypeOf<GameState>().toHaveProperty('phase')
    expectTypeOf<GameState>().toHaveProperty('tokens')
    expectTypeOf<GameState>().toHaveProperty('players')
    expectTypeOf<GameState>().toHaveProperty('currentPlayer')
    expectTypeOf<GameState>().toHaveProperty('winners')
  })

  it('ResolvedMove includes optional capturedTokenId', () => {
    expectTypeOf<ResolvedMove>().toHaveProperty('capturedTokenId')
  })

  it('Player and Token types are well-formed', () => {
    expectTypeOf<Player>().toHaveProperty('color')
    expectTypeOf<Token>().toHaveProperty('isFinished')
  })

  it('GameConfig has humanPlayers array', () => {
    const config: GameConfig = { humanPlayers: ['red', 'blue'], aiDifficulty: 'medium' }
    expect(config.humanPlayers).toHaveLength(2)
  })
})
