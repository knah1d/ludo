import { useGameStore } from '@/store/gameStore'
import { useUIStore } from '@/store/uiStore'
import { useNetworkStore } from '@/store/networkStore'
import DieFace from './DieFace'
import styles from './DiceRoller.module.css'

interface Props {
  onRoll?: () => void
}

export default function DiceRoller({ onRoll }: Props) {
  const state = useGameStore((s) => s.state)
  const isRolling = useUIStore((s) => s.isRolling)
  const myColor = useNetworkStore((s) => s.myColor)

  const isMyTurn = myColor === state.currentPlayer
  const canRoll = state.phase === 'rolling' && !isRolling && isMyTurn

  return (
    <div className={styles.wrap}>
      <div className={`${styles.dieWrap} ${isRolling ? styles.rolling : ''}`}>
        <DieFace value={state.dice.currentRoll ?? 1} size={60} />
      </div>
      <button
        className={styles.btn}
        onClick={onRoll}
        disabled={!canRoll}
        aria-label="Roll dice"
        aria-disabled={!canRoll}
      >
        {isRolling ? 'Rolling…' : 'Roll'}
      </button>
      {state.dice.consecutiveSixes > 0 && (
        <p className={styles.sixNote} aria-live="polite">
          {state.dice.consecutiveSixes} six{state.dice.consecutiveSixes > 1 ? 'es' : ''} in a row
          {state.dice.consecutiveSixes === 2 && ' — one more forfeits!'}
        </p>
      )}
    </div>
  )
}
