import type { GameState, GameEvent, EngineResult } from '@/types/game'
import type { PlayerColor, TokenId } from '@/types/player'
import { rollDice as diceRoll } from './Dice'
import { canMove, isPlayerFinished } from './Rules'
import { resolve } from './Movement'

export class GameEngine {
  private state: GameState

  constructor(state: GameState) {
    this.state = state
  }

  getState(): Readonly<GameState> {
    return this.state
  }

  rollDice(): EngineResult {
    const { state } = this
    if (state.phase !== 'rolling') return { state, events: [] }

    const result = diceRoll(state.dice)
    const events: GameEvent[] = [{ type: 'DICE_ROLLED', roll: result.value }]

    if (result.newConsecutiveSixes >= 3) {
      const nextPlayer = this.nextInOrder(state)
      events.push({ type: 'FORFEIT_SIXES', player: state.currentPlayer })
      events.push({ type: 'TURN_ENDED', nextPlayer })
      this.state = {
        ...state,
        phase: 'rolling',
        currentPlayer: nextPlayer,
        dice: { currentRoll: result.value, consecutiveSixes: 0 },
        movableTokenIds: [],
        capturedThisTurn: false,
        turnCount: state.turnCount + 1,
      }
      return { state: this.state, events }
    }

    const movableTokenIds = this.getMovableTokens(state.currentPlayer, result.value)
    const baseState: GameState = {
      ...state,
      dice: { currentRoll: result.value, consecutiveSixes: result.newConsecutiveSixes },
      movableTokenIds,
      capturedThisTurn: false,
      phase: movableTokenIds.length === 0 ? 'rolling' : 'selecting',
    }

    if (movableTokenIds.length === 0) {
      const nextPlayer = this.nextInOrder(baseState)
      events.push({ type: 'TURN_ENDED', nextPlayer })
      this.state = {
        ...baseState,
        currentPlayer: nextPlayer,
        movableTokenIds: [],
        turnCount: state.turnCount + 1,
      }
      return { state: this.state, events }
    }

    this.state = baseState
    return { state: this.state, events }
  }

  getMovableTokens(player: PlayerColor, roll: number): TokenId[] {
    return Object.values(this.state.tokens)
      .filter((t) => t.color === player && canMove(t, roll, this.state))
      .map((t) => t.id)
  }

  moveToken(tokenId: TokenId): EngineResult {
    const { state } = this
    const token = state.tokens[tokenId]
    if (!token) return { state, events: [] }

    const roll = state.dice.currentRoll
    if (roll === null) return { state, events: [] }

    const move = resolve(token, roll, state)
    const events: GameEvent[] = [{ type: 'TOKEN_MOVED', move }]

    const newTokens = { ...state.tokens }
    newTokens[tokenId] = { ...token, position: move.to, isFinished: move.isFinished }

    if (move.capturedTokenId) {
      const captured = newTokens[move.capturedTokenId]!
      newTokens[move.capturedTokenId] = { ...captured, position: { type: 'home_base' }, isFinished: false }
      events.push({ type: 'TOKEN_CAPTURED', captured: move.capturedTokenId, by: tokenId })
    }

    if (move.isFinished) {
      events.push({ type: 'TOKEN_FINISHED', tokenId })
    }

    let newState: GameState = {
      ...state,
      tokens: newTokens,
      phase: 'checking',
      movableTokenIds: [],
      capturedThisTurn: !!move.capturedTokenId,
    }

    newState = this.checkWin(newState, state.currentPlayer, events)

    this.state = newState
    return { state: this.state, events }
  }

  endTurn(): EngineResult {
    const { state } = this
    const events: GameEvent[] = []
    const roll = state.dice.currentRoll

    const rolledSix = roll === 6 && state.dice.consecutiveSixes < 3
    const gotBonus = rolledSix || state.capturedThisTurn

    if (gotBonus && state.phase !== 'gameover') {
      events.push({ type: 'BONUS_TURN', player: state.currentPlayer })
      this.state = {
        ...state,
        phase: 'rolling',
        dice: { ...state.dice, currentRoll: null },
        movableTokenIds: [],
        capturedThisTurn: false,
      }
      return { state: this.state, events }
    }

    const nextPlayer = this.nextInOrder(state)
    events.push({ type: 'TURN_ENDED', nextPlayer })
    this.state = {
      ...state,
      phase: state.phase === 'gameover' ? 'gameover' : 'rolling',
      currentPlayer: nextPlayer,
      dice: { currentRoll: null, consecutiveSixes: 0 },
      movableTokenIds: [],
      capturedThisTurn: false,
      turnCount: state.turnCount + 1,
    }
    return { state: this.state, events }
  }

  private checkWin(state: GameState, player: PlayerColor, events: GameEvent[]): GameState {
    if (!isPlayerFinished(player, state)) return state
    if (state.winners.includes(player)) return state

    const place = state.winners.length + 1
    events.push({ type: 'PLAYER_WON', color: player, place })

    const winners = [...state.winners, player]
    const remaining = state.turnOrder.filter((c) => !winners.includes(c))

    if (remaining.length === 0) {
      return { ...state, winners, phase: 'gameover' }
    }

    const nextCurrent = remaining.includes(state.currentPlayer)
      ? state.currentPlayer
      : remaining[0]!

    return { ...state, winners, turnOrder: remaining, currentPlayer: nextCurrent }
  }

  private nextInOrder(state: GameState): PlayerColor {
    const { turnOrder, currentPlayer } = state
    const idx = turnOrder.indexOf(currentPlayer)
    return turnOrder[(idx + 1) % turnOrder.length]!
  }
}
