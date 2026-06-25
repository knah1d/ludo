import type { Token as TokenType } from '@/types/player'
import Token from './Token'
import styles from './TokenStack.module.css'

interface Props {
  tokens: TokenType[]
  movableIds?: Set<string>
  onTokenClick?: (id: string) => void
  size?: number
}

export default function TokenStack({ tokens, movableIds, onTokenClick, size = 24 }: Props) {
  if (tokens.length === 0) return null

  if (tokens.length === 1) {
    const t = tokens[0]!
    return (
      <Token
        token={t}
        isMovable={movableIds?.has(t.id)}
        size={size}
        onClick={() => onTokenClick?.(t.id)}
      />
    )
  }

  return (
    <div className={styles.stack}>
      {tokens.map((t, i) => (
        <div
          key={t.id}
          className={styles.layer}
          style={{ zIndex: i, transform: `translate(${i * 3}px, ${-i * 3}px)` }}
        >
          <Token
            token={t}
            isMovable={movableIds?.has(t.id)}
            size={size}
            onClick={() => onTokenClick?.(t.id)}
          />
        </div>
      ))}
      {tokens.length > 2 && (
        <span className={styles.count}>{tokens.length}</span>
      )}
    </div>
  )
}
