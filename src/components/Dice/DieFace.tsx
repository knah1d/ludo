import styles from './DieFace.module.css'

interface Props {
  value: number
  size?: number
}

// Pip positions [cx, cy] for each die face (in a 0–100 coordinate space)
const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[25, 25], [75, 75]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[25, 25], [75, 25], [25, 75], [75, 75]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[25, 20], [75, 20], [25, 50], [75, 50], [25, 80], [75, 80]],
}

export default function DieFace({ value, size = 56 }: Props) {
  const pips = PIPS[value] ?? []
  return (
    <svg
      className={styles.die}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-label={`Die showing ${value}`}
    >
      <rect x="4" y="4" width="92" height="92" rx="16" className={styles.face} />
      {pips.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="8" className={styles.pip} />
      ))}
    </svg>
  )
}
