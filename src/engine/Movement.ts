import type { GameState } from '@/types/game'
import type { Token } from '@/types/player'
import type { ResolvedMove } from '@/types/board'
import {
  pathStepOf, stepToPosition, TOTAL_PATH_LENGTH, ENTRY_SQUARE,
} from './Board'
import { isCapture } from './Rules'

export function resolve(token: Token, roll: number, state: GameState): ResolvedMove {
  const from = token.position

  if (from.type === 'home_base') {
    const trackIndex = ENTRY_SQUARE[token.color]
    const to = { type: 'track' as const, trackIndex }
    const capture = isCapture(to, token, state)
    return {
      tokenId: token.id,
      from,
      to,
      capturedTokenId: capture?.tokenId,
      isFinished: false,
    }
  }

  const currentStep = pathStepOf(token.color, from)
  const newStep = currentStep + roll
  const isFinished = newStep >= TOTAL_PATH_LENGTH
  const to = isFinished ? { type: 'finished' as const } : stepToPosition(token.color, newStep)

  const capture = isFinished ? null : isCapture(to, token, state)

  return {
    tokenId: token.id,
    from,
    to,
    capturedTokenId: capture?.tokenId,
    isFinished,
  }
}
