import type { PlayerColor } from '@/types/player'
import type { Token } from '@/types/player'
import TokenStack from '@/components/Token/TokenStack'
import styles from './HomeBase.module.css'

interface Props {
  color: PlayerColor
  tokens: Token[]
  movableIds?: Set<string>
  onTokenClick?: (id: string) => void
}

// Positions for 4 slots in the home base inner area
const SLOT_POSITIONS = [
  { gridArea: '1 / 1' },
  { gridArea: '1 / 2' },
  { gridArea: '2 / 1' },
  { gridArea: '2 / 2' },
]

export default function HomeBase({ color, tokens, movableIds, onTokenClick }: Props) {
  return (
    <div className={`${styles.base} ${styles[color]}`}>
      <div className={styles.inner}>
        <div className={styles.slots}>
          {SLOT_POSITIONS.map((pos, i) => {
            const token = tokens[i]
            return (
              <div key={i} className={styles.slot} style={{ gridArea: pos.gridArea }}>
                {token && (
                  <TokenStack
                    tokens={[token]}
                    movableIds={movableIds}
                    onTokenClick={onTokenClick}
                    size={26}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
