export type PlayerColor = 'red' | 'blue' | 'green' | 'yellow'
export type AIDifficulty = 'easy' | 'medium' | 'hard'
export type TokenId = `${PlayerColor}-${0 | 1 | 2 | 3}`

export interface Player {
  color: PlayerColor
  name: string
  type: 'human' | 'ai'
  aiDifficulty?: AIDifficulty
  finishOrder?: number
}

export interface Token {
  id: TokenId
  color: PlayerColor
  position: import('./board').Position
  isFinished: boolean
}
