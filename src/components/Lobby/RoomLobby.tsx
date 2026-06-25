import styles from './Lobby.module.css'
import { useNetworkStore } from '@/store/networkStore'
import { stompService } from '@/services/stompService'

const COLOR_HEX: Record<string, string> = {
  red: '#e94560',
  blue: '#3b82f6',
  green: '#10b981',
  yellow: '#f59e0b',
}

export default function RoomLobby() {
  const { room, roomCode, myPlayerId, roomId, playerPresence } = useNetworkStore()

  const players = room?.players ?? []
  const myPlayer = players.find((p) => p.playerId === myPlayerId)
  const isHost = myPlayer?.host ?? false

  function copyCode() {
    if (roomCode) navigator.clipboard.writeText(roomCode)
  }

  function handleStart() {
    if (roomId) stompService.startGame(roomId)
  }

  function handleLeave() {
    if (roomId) {
      stompService.leaveRoom(roomId)
      useNetworkStore.getState().reset()
    }
  }

  return (
    <div className={styles.screen}>
      <div className={styles.card}>
        <h1 className={styles.title}>Room Lobby</h1>
        <p className={styles.subtitle}>Share the code with friends</p>

        <div className={styles.codeDisplay}>{roomCode ?? '------'}</div>
        <div className={styles.shareRow}>
          <button className={styles.shareBtn} onClick={copyCode}>Copy Code</button>
          <span style={{ color: '#4a5568', fontSize: '0.8rem' }}>
            {players.length} / {room?.config?.maxPlayers ?? 4} players
          </span>
        </div>

        <hr className={styles.divider} />

        <div>
          {players.map((p) => {
            const connected = playerPresence[p.playerId] !== false
            return (
              <div key={p.playerId} className={styles.playerRow}>
                <div
                  className={styles.colorDot}
                  style={{ background: COLOR_HEX[p.color] ?? '#888' }}
                />
                <span className={styles.playerName}>
                  {p.name}
                  {p.playerId === myPlayerId && ' (you)'}
                </span>
                {p.host && <span className={styles.hostBadge}>Host</span>}
                <div
                  className={styles.presenceDot}
                  style={{ background: connected ? '#10b981' : '#4a5568' }}
                  title={connected ? 'Online' : 'Offline'}
                />
              </div>
            )
          })}
        </div>

        {isHost && (
          <button
            className={styles.btnPrimary}
            disabled={players.length < 2}
            onClick={handleStart}
            style={{ marginTop: '1rem' }}
          >
            Start Game
          </button>
        )}

        <button className={styles.btnSecondary} onClick={handleLeave}>
          Leave Room
        </button>
      </div>
    </div>
  )
}
