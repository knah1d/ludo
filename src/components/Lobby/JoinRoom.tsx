import { useState } from 'react'
import styles from './Lobby.module.css'
import { stompService } from '@/services/stompService'
import { useNetworkStore } from '@/store/networkStore'

interface Props {
  playerName: string
  onBack: () => void
}

export default function JoinRoom({ playerName, onBack }: Props) {
  const [roomCode, setRoomCode] = useState('')
  const [loading, setLoading] = useState(false)
  const error = useNetworkStore((s) => s.error)
  const connected = useNetworkStore((s) => s.connected)

  function handleJoin() {
    if (!stompService.isConnected()) {
      useNetworkStore.getState().setError('Not connected to server. Please wait and try again.')
      return
    }
    const code = roomCode.trim().toUpperCase()
    if (code.length !== 6) return
    setLoading(true)
    useNetworkStore.getState().setError(null)
    stompService.joinRoom(code, playerName)
    setTimeout(() => setLoading(false), 3000)
  }

  return (
    <div className={styles.screen}>
      <div className={styles.card}>
        <h1 className={styles.title}>Join Room</h1>
        <p className={styles.subtitle}>Enter the 6-character room code</p>

        {!connected && (
          <div className={styles.errorBox}>Connecting to server…</div>
        )}
        {error && <div className={styles.errorBox}>{error}</div>}

        <div className={styles.field}>
          <label className={styles.label}>Room Code</label>
          <input
            className={styles.input}
            placeholder="e.g. ABC123"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            maxLength={6}
            style={{ textTransform: 'uppercase', letterSpacing: '4px', fontSize: '1.3rem' }}
          />
        </div>

        <button
          className={styles.btnPrimary}
          onClick={handleJoin}
          disabled={loading || !connected || roomCode.trim().length !== 6}
        >
          {loading ? 'Joining…' : 'Join Room'}
        </button>
        <button className={styles.btnSecondary} onClick={onBack}>
          Back
        </button>
      </div>
    </div>
  )
}
