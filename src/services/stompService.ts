import { Client, IMessage, StompSubscription } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

type MessageHandler = (msg: IMessage) => void

class StompService {
  private client: Client | null = null
  private subscriptions: Map<string, StompSubscription> = new Map()
  private pendingSubscriptions: Map<string, MessageHandler> = new Map()

  connect(url: string, onConnect?: () => void, onDisconnect?: () => void): void {
    if (this.client?.connected) return

    this.client = new Client({
      webSocketFactory: () => new SockJS(url) as WebSocket,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      reconnectDelay: 5000,
      debug: (str) => console.log('[STOMP frame]', str),
      onConnect: () => {
        // Re-subscribe to any pending subscriptions
        this.pendingSubscriptions.forEach((handler, dest) => {
          this.doSubscribe(dest, handler)
        })
        onConnect?.()
      },
      onDisconnect: () => {
        this.subscriptions.clear()
        onDisconnect?.()
      },
      onStompError: (frame) => {
        console.error('[STOMP error]', frame)
      },
      onWebSocketError: (event) => {
        console.error('[STOMP WebSocket error]', event)
      },
    })

    this.client.activate()
  }

  disconnect(): void {
    this.subscriptions.clear()
    this.pendingSubscriptions.clear()
    this.client?.deactivate()
    this.client = null
  }

  subscribe(destination: string, handler: MessageHandler): void {
    this.pendingSubscriptions.set(destination, handler)
    if (this.client?.connected) {
      this.doSubscribe(destination, handler)
    }
  }

  private doSubscribe(destination: string, handler: MessageHandler): void {
    // Unsubscribe existing if any
    this.subscriptions.get(destination)?.unsubscribe()
    const sub = this.client!.subscribe(destination, handler)
    this.subscriptions.set(destination, sub)
  }

  unsubscribe(destination: string): void {
    this.subscriptions.get(destination)?.unsubscribe()
    this.subscriptions.delete(destination)
    this.pendingSubscriptions.delete(destination)
  }

  publish(destination: string, body: object): void {
    if (!this.client?.connected) {
      console.warn('STOMP: not connected, dropping message to', destination)
      return
    }
    this.client.publish({ destination, body: JSON.stringify(body) })
  }

  // Typed publish helpers
  createRoom(playerName: string, config: { maxPlayers: number; aiDifficulty: string }): void {
    this.publish('/app/room.create', { playerName, config })
  }

  joinRoom(roomCode: string, playerName: string): void {
    this.publish('/app/room.join', { roomCode, playerName })
  }

  leaveRoom(roomId: string): void {
    this.publish('/app/room.leave', { roomId })
  }

  startGame(roomId: string): void {
    this.publish('/app/room.start', { roomId })
  }

  rollDice(roomId: string): void {
    this.publish('/app/game.roll', { roomId })
  }

  moveToken(roomId: string, tokenId: string): void {
    this.publish('/app/game.move', { roomId, tokenId })
  }

  reconnect(roomId: string, jwt: string): void {
    this.publish('/app/game.reconnect', { roomId, jwt })
  }

  isConnected(): boolean {
    return this.client?.connected ?? false
  }
}

export const stompService = new StompService()
