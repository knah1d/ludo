import type { PlayerColor, Player, Token, TokenId, AIDifficulty } from './player'
import type { ResolvedMove } from './board'

export type GamePhase =
  | 'setup'
  | 'rolling'
  | 'selecting'
  | 'animating'
  | 'checking'
  | 'gameover'

export interface DiceState {
  currentRoll: number | null
  consecutiveSixes: number
}

export interface GameConfig {
  humanPlayers: PlayerColor[]
  aiDifficulty: AIDifficulty
}

export interface GameState {
  phase: GamePhase
  config: GameConfig
  players: Record<PlayerColor, Player>
  tokens: Record<TokenId, Token>
  currentPlayer: PlayerColor
  dice: DiceState
  movableTokenIds: TokenId[]
  turnOrder: PlayerColor[]
  winners: PlayerColor[]
  turnCount: number
  capturedThisTurn: boolean
}

export type GameEvent =
  | { type: 'DICE_ROLLED'; roll: number }
  | { type: 'TOKEN_MOVED'; move: ResolvedMove }
  | { type: 'TOKEN_CAPTURED'; captured: TokenId; by: TokenId }
  | { type: 'TOKEN_FINISHED'; tokenId: TokenId }
  | { type: 'PLAYER_WON'; color: PlayerColor; place: number }
  | { type: 'TURN_ENDED'; nextPlayer: PlayerColor }
  | { type: 'FORFEIT_SIXES'; player: PlayerColor }
  | { type: 'BONUS_TURN'; player: PlayerColor }

export interface EngineResult {
  state: GameState
  events: GameEvent[]
}
