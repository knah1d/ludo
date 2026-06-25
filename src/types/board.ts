import type { PlayerColor, TokenId } from './player'

export type PositionType = 'home_base' | 'track' | 'home_column' | 'finished'

export interface Position {
  type: PositionType
  trackIndex?: number
  columnIndex?: number
  color?: PlayerColor
}

export interface ResolvedMove {
  tokenId: TokenId
  from: Position
  to: Position
  capturedTokenId?: TokenId
  isFinished: boolean
}
