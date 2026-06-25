import { useEffect } from 'react'
import { stompService } from '@/services/stompService'
import { useNetworkStore } from '@/store/networkStore'
import { useGameStore } from '@/store/gameStore'
import type {
  RoomInitResponse,
  RoomStateResponse,
  GameStateResponse,
  ErrorResponse,
  PresenceEvent,
} from '@/types/dto'

export function useStomp(serverUrl: string) {
  useEffect(() => {
    stompService.connect(
      serverUrl,
      () => {
        console.log('[STOMP] Connected')
        useNetworkStore.getState().setConnected(true)

        // Subscribe to personal init channel
        stompService.subscribe('/user/queue/room.init', (msg) => {
          console.log('[STOMP] room.init received:', msg.body)
          const data: RoomInitResponse = JSON.parse(msg.body)
          useNetworkStore.getState().setRoomInit(data)
          subscribeToRoom(data.roomId)
        })

        stompService.subscribe('/user/queue/errors', (msg) => {
          console.log('[STOMP] error received:', msg.body)
          const data: ErrorResponse = JSON.parse(msg.body)
          useNetworkStore.getState().setError(data.message)
        })

        stompService.subscribe('/user/queue/game.init', (msg) => {
          console.log('[STOMP] game.init received:', msg.body)
          const data: GameStateResponse = JSON.parse(msg.body)
          useGameStore.getState().applyServerState(data.gameState)
          useNetworkStore.getState().setGameStarted()
        })

        // Attempt reconnection if we have saved credentials
        const savedJwt = localStorage.getItem('ludo_jwt')
        const savedRoomId = localStorage.getItem('ludo_roomId')
        if (savedJwt && savedRoomId) {
          console.log('[STOMP] Attempting reconnect for room:', savedRoomId)
          stompService.reconnect(savedRoomId, savedJwt)
        }
      },
      () => {
        console.log('[STOMP] Disconnected')
        useNetworkStore.getState().setConnected(false)
      },
    )

    return () => {
      stompService.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverUrl])
}

function subscribeToRoom(roomId: string) {
  stompService.subscribe(`/topic/room/${roomId}`, (msg) => {
    const data: RoomStateResponse = JSON.parse(msg.body)
    useNetworkStore.getState().setRoomState(data)

    if (data.eventType === 'GAME_STARTED') {
      useNetworkStore.getState().setGameStarted()
      subscribeToGame(roomId)
    }
  })
}

function subscribeToGame(roomId: string) {
  stompService.subscribe(`/topic/game/${roomId}`, (msg) => {
    const data: GameStateResponse = JSON.parse(msg.body)
    useGameStore.getState().applyServerState(data.gameState)
  })

  stompService.subscribe(`/topic/game/${roomId}/presence`, (msg) => {
    const data: PresenceEvent = JSON.parse(msg.body)
    useNetworkStore.getState().setPlayerPresence(data.playerId, data.connected)
  })
}
