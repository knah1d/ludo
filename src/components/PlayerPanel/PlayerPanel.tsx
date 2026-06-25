import { useGameStore } from '@/store/gameStore'
import type { PlayerColor } from '@/types/player'
import styles from './PlayerPanel.module.css'

const COLORS: PlayerColor[] = ['red', 'blue', 'green', 'yellow']

export default function PlayerPanel() {
  const state = useGameStore((s) => s.state)

  return (
    <div className={styles.panel}>
      {COLORS.filter((c) => state.turnOrder.includes(c)).map((color) => {
        const player = state.players[color]
        const tokens = Object.values(state.tokens).filter((t) => t.color === color)
        const inHome    = tokens.filter((t) => t.position.type === 'home_base').length
        const active    = tokens.filter((t) => t.position.type === 'track' || t.position.type === 'home_column').length
        const finished  = tokens.filter((t) => t.isFinished).length
        const isCurrent = state.currentPlayer === color
        const rank = state.winners.indexOf(color)

        return (
          <div
            key={color}
            className={`${styles.player} ${styles[color]} ${isCurrent ? styles.active : ''}`}
            aria-current={isCurrent ? 'true' : undefined}
          >
            <div className={styles.name}>
              {player.name}
              {rank >= 0 && <span className={styles.rank}> #{rank + 1}</span>}
              {player.type === 'ai' && <span className={styles.ai}>AI</span>}
            </div>
            <div className={styles.counts}>
              <span title="In base">🏠 {inHome}</span>
              <span title="On board">▶ {active}</span>
              <span title="Finished">✓ {finished}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
