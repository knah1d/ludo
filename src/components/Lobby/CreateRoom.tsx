import { useState } from 'react'
import styles from './Lobby.module.css'
import { stompService } from '@/services/stompService'
import { useNetworkStore } from '@/store/networkStore'

interface Props {
  playerName: string
  onBack: () => void
}

export default function CreateRoom({ playerName, onBack }: Props) {
  const [maxPlayers, setMaxPlayers] = useState(4)
  const [aiDifficulty, setAiDifficulty] = useState('medium')
  const [loading, setLoading] = useState(false)
  const error = useNetworkStore((s) => s.error)
  const connected = useNetworkStore((s) => s.connected)

  function handleCreate() {
    console.log('[CreateRoom] handleCreate, connected:', stompService.isConnected())
    if (!stompService.isConnected()) {
      useNetworkStore.getState().setError('Not connected to server. Please wait and try again.')
      return
    }
    setLoading(true)
    useNetworkStore.getState().setError(null)
    console.log('[CreateRoom] sending createRoom:', playerName, { maxPlayers, aiDifficulty })
    stompService.createRoom(playerName, { maxPlayers, aiDifficulty })
    // Room init response handled in useStomp → transitions to RoomLobby
    setTimeout(() => setLoading(false), 3000)
  }

  return (
    <div className={styles.screen}>
      <div className={styles.card}>
        <h1 className={styles.title}>Create Room</h1>
        <p className={styles.subtitle}>Set up your game</p>

        {!connected && (
          <div className={styles.errorBox}>Connecting to server…</div>
        )}
        {error && <div className={styles.errorBox}>{error}</div>}

        <div className={styles.field}>
          <label className={styles.label}>Max Players</label>
          <select
            className={styles.select}
            value={maxPlayers}
            onChange={(e) => setMaxPlayers(Number(e.target.value))}
          >
            <option value={2}>2 Players</option>
            <option value={3}>3 Players</option>
            <option value={4}>4 Players</option>
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>AI Difficulty (for empty slots)</label>
          <select
            className={styles.select}
            value={aiDifficulty}
            onChange={(e) => setAiDifficulty(e.target.value)}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <button className={styles.btnPrimary} onClick={handleCreate} disabled={loading || !connected}>
          {loading ? 'Creating…' : 'Create Room'}
        </button>
        <button className={styles.btnSecondary} onClick={onBack}>
          Back
        </button>
      </div>
    </div>
  )
}
