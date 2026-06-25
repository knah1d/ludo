export type EventType =
  | 'ROOM_CREATED' | 'PLAYER_JOINED' | 'PLAYER_LEFT' | 'GAME_STARTED'
  | 'DICE_ROLLED' | 'TOKEN_MOVED' | 'PLAYER_CAPTURED' | 'TURN_CHANGED'
  | 'GAME_FINISHED' | 'BONUS_TURN' | 'FORFEIT_SIXES' | 'TOKEN_FINISHED'
  | 'PLAYER_WON' | 'PLAYER_DISCONNECTED' | 'PLAYER_RECONNECTED'

export type ServerPlayerColor = 'red' | 'blue' | 'green' | 'yellow'
export type ServerGamePhase = 'setup' | 'rolling' | 'selecting' | 'animating' | 'checking' | 'gameover'
export type RoomStatus = 'WAITING' | 'PLAYING' | 'FINISHED'

export interface PositionDTO {
  type: string
  trackIndex?: number
  columnIndex?: number
  color?: string
}

export interface TokenDTO {
  id: string
  color: string
  position: PositionDTO
  finished: boolean
}

export interface DiceStateDTO {
  currentRoll: number | null
  consecutiveSixes: number
}

export interface GameStateDTO {
  phase: ServerGamePhase
  currentPlayer: ServerPlayerColor
  movableTokenIds: string[]
  turnOrder: string[]
  winners: string[]
  turnCount: number
  capturedThisTurn: boolean
  dice: DiceStateDTO
  tokens: Record<string, TokenDTO>
}

export interface GameEventDTO {
  type: string
  payload: Record<string, unknown>
}

export interface RoomPlayerDTO {
  playerId: string
  name: string
  color: string
  connected: boolean
  host: boolean
  ready: boolean
}

export interface RoomConfig {
  maxPlayers: number
  aiDifficulty: string
  turnTimeLimitSeconds?: number
}

export interface RoomStateResponse {
  roomId: string
  eventType: EventType
  players: RoomPlayerDTO[]
  status: RoomStatus
  config: RoomConfig
}

export interface RoomInitResponse {
  roomId: string
  roomCode: string
  yourColor: ServerPlayerColor
  yourPlayerId: string
  jwt: string
}

export interface GameStateResponse {
  roomId: string
  eventType: EventType
  gameState: GameStateDTO
  events: GameEventDTO[]
}

export interface ErrorResponse {
  code: string
  message: string
}

export interface PresenceEvent {
  playerId: string
  connected: boolean
  eventType: 'PLAYER_DISCONNECTED' | 'PLAYER_RECONNECTED'
}
