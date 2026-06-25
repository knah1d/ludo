import { useState } from 'react'
import styles from './Lobby.module.css'
import CreateRoom from './CreateRoom'
import JoinRoom from './JoinRoom'

type View = 'main' | 'create' | 'join'

export default function LobbyScreen() {
  const [view, setView] = useState<View>('main')
  const [playerName, setPlayerName] = useState('')

  if (view === 'create') return <CreateRoom playerName={playerName} onBack={() => setView('main')} />
  if (view === 'join') return <JoinRoom playerName={playerName} onBack={() => setView('main')} />

  return (
    <div className={styles.screen}>
      <div className={styles.card}>
        <h1 className={styles.title}>LUDO</h1>
        <p className={styles.subtitle}>Multiplayer Edition</p>

        <div className={styles.field}>
          <label className={styles.label}>Your Name</label>
          <input
            className={styles.input}
            placeholder="Enter your name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={20}
          />
        </div>

        <button
          className={styles.btnPrimary}
          disabled={!playerName.trim()}
          onClick={() => setView('create')}
        >
          Create Room
        </button>
        <button
          className={styles.btnSecondary}
          disabled={!playerName.trim()}
          onClick={() => setView('join')}
        >
          Join Room
        </button>
      </div>
    </div>
  )
}
