import type { GameState } from '@/types/game'
import type { TokenId, PlayerColor, AIDifficulty } from '@/types/player'
import { pathStepOf, TOTAL_PATH_LENGTH, PLAYER_TRACK_STEPS, ENTRY_SQUARE, SAFE_SQUARES } from './Board'
import { canMove } from './Rules'

export function getAIMove(
  color: PlayerColor,
  state: GameState,
  difficulty: AIDifficulty,
): TokenId | null {
  const roll = state.dice.currentRoll
  if (roll === null) return null

  const candidates = Object.values(state.tokens)
    .filter((t) => t.color === color && canMove(t, roll, state))
    .map((t) => t.id)

  if (candidates.length === 0) return null
  if (candidates.length === 1) return candidates[0]!
  if (difficulty === 'easy') return candidates[Math.floor(Math.random() * candidates.length)]!

  const scored = candidates.map((id) => ({
    id,
    score: scoreMove(id, color, roll, state, difficulty),
  }))
  scored.sort((a, b) => b.score - a.score)
  return scored[0]!.id
}

function scoreMove(
  tokenId: TokenId,
  color: PlayerColor,
  roll: number,
  state: GameState,
  difficulty: AIDifficulty,
): number {
  const token = state.tokens[tokenId]!
  if (token.position.type === 'home_base') return 1

  const currentStep = pathStepOf(color, token.position)
  const newStep = currentStep + roll

  if (newStep >= TOTAL_PATH_LENGTH) return 1000

  let score = newStep

  if (willCapture(color, newStep, state)) {
    score += difficulty === 'hard' ? 80 : 50
  }

  if (difficulty === 'hard' && isExposed(color, newStep)) {
    score -= 25
  }

  return score
}

function willCapture(color: PlayerColor, newStep: number, state: GameState): boolean {
  if (newStep >= PLAYER_TRACK_STEPS) return false
  const trackIndex = (ENTRY_SQUARE[color] + newStep) % 52
  if (SAFE_SQUARES.has(trackIndex)) return false
  const enemies = Object.values(state.tokens).filter(
    (t) =>
      t.color !== color &&
      t.position.type === 'track' &&
      t.position.trackIndex === trackIndex,
  )
  return enemies.length === 1
}

function isExposed(color: PlayerColor, newStep: number): boolean {
  if (newStep >= PLAYER_TRACK_STEPS) return false
  const trackIndex = (ENTRY_SQUARE[color] + newStep) % 52
  return !SAFE_SQUARES.has(trackIndex)
}
