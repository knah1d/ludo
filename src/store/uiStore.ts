import { create } from 'zustand'
import type { TokenId } from '@/types/player'
import type { GameEvent } from '@/types/game'

interface UIStore {
  selectedTokenId: TokenId | null
  highlightedTrackIndices: number[]
  animatingTokenIds: Set<TokenId>
  isRolling: boolean
  lastEvent: GameEvent | null

  selectToken: (id: TokenId | null) => void
  setHighlightedCells: (indices: number[]) => void
  startAnimation: (id: TokenId) => void
  endAnimation: (id: TokenId) => void
  setRolling: (v: boolean) => void
  setLastEvent: (e: GameEvent | null) => void
  clearTurnUI: () => void
}

export const useUIStore = create<UIStore>((set) => ({
  selectedTokenId: null,
  highlightedTrackIndices: [],
  animatingTokenIds: new Set(),
  isRolling: false,
  lastEvent: null,

  selectToken: (id) => set({ selectedTokenId: id }),

  setHighlightedCells: (indices) => set({ highlightedTrackIndices: indices }),

  startAnimation: (id) =>
    set((s) => ({ animatingTokenIds: new Set(s.animatingTokenIds).add(id) })),

  endAnimation: (id) =>
    set((s) => {
      const next = new Set(s.animatingTokenIds)
      next.delete(id)
      return { animatingTokenIds: next }
    }),

  setRolling: (v) => set({ isRolling: v }),

  setLastEvent: (e) => set({ lastEvent: e }),

  clearTurnUI: () =>
    set({
      selectedTokenId: null,
      highlightedTrackIndices: [],
      isRolling: false,
    }),
}))
