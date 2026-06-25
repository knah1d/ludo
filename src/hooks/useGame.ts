import { useGameStore } from '@/store/gameStore'
import { useUIStore } from '@/store/uiStore'
import { useNetworkStore } from '@/store/networkStore'
import { stompService } from '@/services/stompService'

export function useGame() {
  const state = useGameStore((s) => s.state)
  const isRolling = useUIStore((s) => s.isRolling)
  const { roomId, myColor } = useNetworkStore()

  function handleRoll() {
    if (state.phase !== 'rolling') return
    if (isRolling) return

    if (roomId && myColor) {
      // Multiplayer: only roll if it's our turn
      if (state.currentPlayer !== myColor) return
      useUIStore.getState().setRolling(true)
      stompService.rollDice(roomId)
      setTimeout(() => useUIStore.getState().setRolling(false), 500)
    }
  }

  function handleTokenClick(tokenId: string) {
    if (state.phase !== 'selecting') return
    if (!state.movableTokenIds.includes(tokenId as import('@/types/player').TokenId)) return

    if (roomId && myColor) {
      // Multiplayer: only move if it's our turn
      if (state.currentPlayer !== myColor) return
      stompService.moveToken(roomId, tokenId)
    }
  }

  return { handleRoll, handleTokenClick }
}
