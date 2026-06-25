import { useGameStore } from '@/store/gameStore'
import styles from './GameOverlay.module.css'

const MEDALS = ['🥇', '🥈', '🥉', '🏅']
const COLOR_LABEL: Record<string, string> = {
  red: 'Red', blue: 'Blue', green: 'Green', yellow: 'Yellow',
}

export default function GameOverlay() {
  const state = useGameStore((s) => s.state)
  const reset = useGameStore((s) => s.reset)

  if (state.phase !== 'gameover') return null

  // Any remaining players (didn't finish) come after the winners
  const allColors = ['red', 'blue', 'green', 'yellow'] as const
  const remaining = allColors.filter((c) => !state.winners.includes(c))
  const rankings = [...state.winners, ...remaining]

  return (
    <div className={styles.backdrop}>
      <div className={styles.panel} role="dialog" aria-modal="true" aria-label="Game over">
        <h2 className={styles.title}>Game Over</h2>
        <ol className={styles.list}>
          {rankings.map((color, i) => (
            <li key={color} className={`${styles.row} ${styles[color]}`}>
              <span className={styles.medal}>{MEDALS[i]}</span>
              <span className={styles.name}>{COLOR_LABEL[color]}</span>
              {i < state.winners.length
                ? <span className={styles.status}>Finished</span>
                : <span className={styles.status} style={{ opacity: 0.5 }}>Did not finish</span>
              }
            </li>
          ))}
        </ol>
        <button className={styles.btn} onClick={reset}>Play Again</button>
      </div>
    </div>
  )
}
