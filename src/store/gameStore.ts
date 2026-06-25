import { create } from 'zustand'
import type { GameState, GameConfig, GameEvent } from '@/types/game'
import type { PlayerColor, TokenId, Token, Player } from '@/types/player'
import type { Position, PositionType } from '@/types/board'
import type { GameStateDTO, TokenDTO } from '@/types/dto'
import { GameEngine } from '@/engine/GameEngine'

function broadcastEvents(events: GameEvent[]) {
  // Lazy import to avoid circular dependency
  import('@/store/uiStore').then(({ useUIStore }) => {
    const capture = events.find((e) => e.type === 'TOKEN_CAPTURED')
    if (capture) useUIStore.getState().setLastEvent(capture)
  })
}

const COLORS: PlayerColor[] = ['red', 'blue', 'green', 'yellow']

export function createInitialState(config: GameConfig): GameState {
  const players: Record<PlayerColor, Player> = {} as Record<PlayerColor, Player>
  const tokens: Record<TokenId, Token> = {} as Record<TokenId, Token>

  for (const color of COLORS) {
    players[color] = {
      color,
      name: color.charAt(0).toUpperCase() + color.slice(1),
      type: config.humanPlayers.includes(color) ? 'human' : 'ai',
      aiDifficulty: config.aiDifficulty,
    }
    for (let i = 0; i < 4; i++) {
      const id = `${color}-${i}` as TokenId
      tokens[id] = { id, color, position: { type: 'home_base' }, isFinished: false }
    }
  }

  return {
    phase: 'setup',
    config,
    players,
    tokens,
    currentPlayer: 'red',
    dice: { currentRoll: null, consecutiveSixes: 0 },
    movableTokenIds: [],
    turnOrder: [...COLORS],
    winners: [],
    turnCount: 0,
    capturedThisTurn: false,
  }
}

interface GameStore {
  state: GameState
  lastEvents: GameEvent[]
  init: (config: GameConfig) => void
  reset: () => void
  rollDice: () => void
  moveToken: (tokenId: TokenId) => void
  endTurn: () => void
  applyServerState: (dto: GameStateDTO) => void
}

const DEFAULT_CONFIG: GameConfig = {
  humanPlayers: ['red', 'blue', 'green', 'yellow'],
  aiDifficulty: 'medium',
}

export const useGameStore = create<GameStore>((set, get) => ({
  state: createInitialState(DEFAULT_CONFIG),
  lastEvents: [],

  init(config) {
    const s = createInitialState(config)
    set({ state: { ...s, phase: 'rolling' }, lastEvents: [] })
  },

  reset() {
    const { state } = get()
    set({ state: createInitialState(state.config), lastEvents: [] })
    // Go straight back to setup so player can reconfigure
  },

  rollDice() {
    const engine = new GameEngine(get().state)
    const result = engine.rollDice()
    set({ state: result.state, lastEvents: result.events })
    broadcastEvents(result.events)
  },

  moveToken(tokenId) {
    const engine = new GameEngine(get().state)
    const result = engine.moveToken(tokenId)
    set({ state: result.state, lastEvents: result.events })
    broadcastEvents(result.events)
  },

  endTurn() {
    const engine = new GameEngine(get().state)
    const result = engine.endTurn()
    set({ state: result.state, lastEvents: result.events })
    broadcastEvents(result.events)
  },

  applyServerState(dto: GameStateDTO) {
    const existing = get().state
    const colors: PlayerColor[] = ['red', 'blue', 'green', 'yellow']

    const players: Record<PlayerColor, Player> = {} as Record<PlayerColor, Player>
    for (const color of colors) {
      players[color] = existing.players[color] ?? {
        color,
        name: color.charAt(0).toUpperCase() + color.slice(1),
        type: dto.turnOrder.includes(color) ? 'human' : 'ai',
        aiDifficulty: 'medium',
      }
    }

    const tokens: Record<TokenId, Token> = {} as Record<TokenId, Token>
    for (const [id, t] of Object.entries(dto.tokens)) {
      tokens[id as TokenId] = {
        id: id as TokenId,
        color: t.color as PlayerColor,
        position: dtoPositionToPosition(t),
        isFinished: t.finished,
      }
    }

    const newState: GameState = {
      phase: dto.phase,
      config: existing.config,
      players,
      tokens,
      currentPlayer: dto.currentPlayer as PlayerColor,
      dice: { currentRoll: dto.dice.currentRoll, consecutiveSixes: dto.dice.consecutiveSixes },
      movableTokenIds: dto.movableTokenIds as TokenId[],
      turnOrder: dto.turnOrder as PlayerColor[],
      winners: dto.winners as PlayerColor[],
      turnCount: dto.turnCount,
      capturedThisTurn: dto.capturedThisTurn,
    }

    set({ state: newState, lastEvents: [] })
  },
}))

function dtoPositionToPosition(t: TokenDTO): Position {
  const type = t.position.type as PositionType
  return {
    type,
    trackIndex: t.position.trackIndex,
    columnIndex: t.position.columnIndex,
    color: t.position.color as PlayerColor | undefined,
  }
}
