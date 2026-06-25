import type { Token as TokenType } from '@/types/player'
import styles from './Token.module.css'

interface Props {
  token: TokenType
  isMovable?: boolean
  isSelected?: boolean
  size?: number
  onClick?: () => void
}

export default function Token({ token, isMovable, isSelected, size = 28, onClick }: Props) {
  const cls = [
    styles.token,
    styles[token.color],
    isMovable ? styles.movable : '',
    isSelected ? styles.selected : '',
  ].filter(Boolean).join(' ')

  return (
    <button
      className={cls}
      style={{ width: size, height: size }}
      onClick={isMovable ? onClick : undefined}
      aria-label={`${token.color} token ${token.id.split('-')[1]}`}
      aria-disabled={!isMovable}
      tabIndex={isMovable ? 0 : -1}
    >
      <svg viewBox="0 0 20 20" className={styles.icon}>
        <circle cx="10" cy="7" r="4" />
        <ellipse cx="10" cy="15" rx="5" ry="3" />
      </svg>
    </button>
  )
}
