import Board from '@/components/Board/Board'
import DiceRoller from '@/components/Dice/DiceRoller'
import PlayerPanel from '@/components/PlayerPanel/PlayerPanel'
import GameOverlay from './GameOverlay'
import EventToast from './EventToast'
import { useGame } from '@/hooks/useGame'
import { useGameStore } from '@/store/gameStore'
import { stompService } from '@/services/stompService'
import styles from './GameScreen.module.css'

export default function GameScreen() {
  const { handleRoll, handleTokenClick } = useGame()
  const currentPlayer = useGameStore((s) => s.state.currentPlayer)
  const phase = useGameStore((s) => s.state.phase)
  const connected = stompService.isConnected()

  const playerLabel = currentPlayer.charAt(0).toUpperCase() + currentPlayer.slice(1)

  return (
    <div className={styles.screen}>
      {!connected && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
          background: '#e94560', color: 'white', textAlign: 'center',
          padding: '0.5rem', fontSize: '0.9rem', fontWeight: 600,
        }}>
          Disconnected — reconnecting…
        </div>
      )}

      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label="Players and dice">
          <PlayerPanel />
          <DiceRoller onRoll={handleRoll} />
        </aside>
        <main className={styles.boardWrap} aria-label="Game board">
          <Board onTokenClick={handleTokenClick} />
        </main>
      </div>

      <GameOverlay />
      <EventToast />

      {phase !== 'gameover' && (
        <div className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">
          {playerLabel}&apos;s turn
        </div>
      )}
    </div>
  )
}
