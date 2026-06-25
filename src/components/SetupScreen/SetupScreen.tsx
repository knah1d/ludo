import { useState } from 'react'
import { useGameStore } from '@/store/gameStore'
import type { PlayerColor, AIDifficulty } from '@/types/player'
import styles from './SetupScreen.module.css'

const ALL_COLORS: PlayerColor[] = ['red', 'blue', 'green', 'yellow']
const COLOR_LABEL: Record<PlayerColor, string> = {
  red: 'Red', blue: 'Blue', green: 'Green', yellow: 'Yellow',
}

export default function SetupScreen() {
  const init = useGameStore((s) => s.init)
  const [humanPlayers, setHumanPlayers] = useState<PlayerColor[]>(['red'])
  const [difficulty, setDifficulty] = useState<AIDifficulty>('medium')

  function togglePlayer(color: PlayerColor) {
    setHumanPlayers((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color],
    )
  }

  function handleStart() {
    init({ humanPlayers, aiDifficulty: difficulty })
  }

  return (
    <div className={styles.screen}>
      <div className={styles.panel}>
        <div className={styles.logo}>
          <span style={{ color: '#e85555' }}>■</span>
          <span style={{ color: '#4488dd' }}>■</span>
          <span style={{ color: '#44aa66' }}>■</span>
          <span style={{ color: '#ddaa22' }}>■</span>
        </div>
        <h1 className={styles.title}>Ludo</h1>
        <p className={styles.subtitle}>Select which players are human</p>

        <div className={styles.players}>
          {ALL_COLORS.map((color) => {
            const isHuman = humanPlayers.includes(color)
            return (
              <button
                key={color}
                className={`${styles.playerBtn} ${styles[color]} ${isHuman ? styles.human : ''}`}
                onClick={() => togglePlayer(color)}
                aria-pressed={isHuman}
              >
                <span className={styles.playerDot} />
                <span className={styles.playerName}>{COLOR_LABEL[color]}</span>
                <span className={styles.playerType}>{isHuman ? 'Human' : 'AI'}</span>
              </button>
            )
          })}
        </div>

        <div className={styles.diffRow}>
          <label className={styles.diffLabel}>AI Difficulty</label>
          <div className={styles.diffBtns}>
            {(['easy', 'medium', 'hard'] as AIDifficulty[]).map((d) => (
              <button
                key={d}
                className={`${styles.diffBtn} ${difficulty === d ? styles.active : ''}`}
                onClick={() => setDifficulty(d)}
                aria-pressed={difficulty === d}
              >
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <button className={styles.startBtn} onClick={handleStart}>
          Start Game
        </button>
      </div>
    </div>
  )
}
