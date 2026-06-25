import { create } from 'zustand'
import type { RoomInitResponse, RoomStateResponse, ServerPlayerColor } from '@/types/dto'

export type AppPhase = 'lobby' | 'room' | 'game'

interface NetworkStore {
  appPhase: AppPhase
  connected: boolean
  roomId: string | null
  roomCode: string | null
  myPlayerId: string | null
  myColor: ServerPlayerColor | null
  myJwt: string | null
  room: RoomStateResponse | null
  playerPresence: Record<string, boolean>
  error: string | null

  setConnected(val: boolean): void
  setRoomInit(r: RoomInitResponse): void
  setRoomState(r: RoomStateResponse): void
  setGameStarted(): void
  setPlayerPresence(playerId: string, connected: boolean): void
  setError(msg: string | null): void
  reset(): void
}

export const useNetworkStore = create<NetworkStore>((set) => ({
  appPhase: 'lobby',
  connected: false,
  roomId: null,
  roomCode: null,
  myPlayerId: null,
  myColor: null,
  myJwt: null,
  room: null,
  playerPresence: {},
  error: null,

  setConnected(val) {
    set({ connected: val })
  },

  setRoomInit(r) {
    localStorage.setItem('ludo_jwt', r.jwt)
    localStorage.setItem('ludo_roomId', r.roomId)
    localStorage.setItem('ludo_playerId', r.yourPlayerId)
    set({
      appPhase: 'room',
      roomId: r.roomId,
      roomCode: r.roomCode,
      myPlayerId: r.yourPlayerId,
      myColor: r.yourColor,
      myJwt: r.jwt,
      error: null,
    })
  },

  setRoomState(r) {
    set({ room: r })
  },

  setGameStarted() {
    set({ appPhase: 'game' })
  },

  setPlayerPresence(playerId, connected) {
    set((s) => ({
      playerPresence: { ...s.playerPresence, [playerId]: connected },
    }))
  },

  setError(msg) {
    set({ error: msg })
  },

  reset() {
    localStorage.removeItem('ludo_jwt')
    localStorage.removeItem('ludo_roomId')
    localStorage.removeItem('ludo_playerId')
    set({
      appPhase: 'lobby',
      roomId: null,
      roomCode: null,
      myPlayerId: null,
      myColor: null,
      myJwt: null,
      room: null,
      playerPresence: {},
      error: null,
    })
  },
}))
