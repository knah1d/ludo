import { getCellInfo } from '@/utils/boardGeometry'
import { useGameStore } from '@/store/gameStore'
import { homeBaseTokens, trackOccupants, homeColumnTokens } from '@/store/selectors'
import type { PlayerColor } from '@/types/player'
import Cell from './Cell'
import HomeBase from './HomeBase'
import TokenStack from '@/components/Token/TokenStack'
import styles from './Board.module.css'

const GRID_SIZE = 15

const HOME_BASE_ORIGINS: Record<PlayerColor, [number, number]> = {
  blue:   [0, 0],
  green:  [0, 9],
  red:    [9, 0],
  yellow: [9, 9],
}

interface Props {
  onTokenClick?: (tokenId: string) => void
}

export default function Board({ onTokenClick }: Props) {
  const gameState = useGameStore((s) => s.state)
  const movableIds = new Set(gameState.movableTokenIds as string[])
  const trackOcc = trackOccupants(gameState)
  const cells: React.ReactNode[] = []

  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const info = getCellInfo(row, col)

      if (info.type === 'home-base') {
        const color = info.color as PlayerColor
        const [originRow, originCol] = HOME_BASE_ORIGINS[color]
        if (row === originRow && col === originCol) {
          const tokens = homeBaseTokens(gameState, color)
          cells.push(
            <HomeBase
              key={`hb-${color}`}
              color={color}
              tokens={tokens}
              movableIds={movableIds}
              onTokenClick={onTokenClick}
            />,
          )
        }
        continue
      }

      if (info.type === 'home-column') {
        const color = info.color as PlayerColor
        const colTokens = homeColumnTokens(gameState, color)
        const tokensHere = colTokens.get(info.homeColumnIndex ?? 0) ?? []
        cells.push(
          <Cell key={`${row}-${col}`} info={info}>
            {tokensHere.length > 0 && (
              <TokenStack tokens={tokensHere} movableIds={movableIds} onTokenClick={onTokenClick} size={22} />
            )}
          </Cell>,
        )
        continue
      }

      if (info.type === 'track' || info.type === 'track-safe') {
        const tokensHere = trackOcc.get(info.trackIndex ?? -1) ?? []
        cells.push(
          <Cell key={`${row}-${col}`} info={info}>
            {tokensHere.length > 0 && (
              <TokenStack tokens={tokensHere} movableIds={movableIds} onTokenClick={onTokenClick} size={22} />
            )}
          </Cell>,
        )
        continue
      }

      cells.push(<Cell key={`${row}-${col}`} info={info} />)
    }
  }

  return (
    <div className={styles.board} role="grid" aria-label="Ludo board">
      {cells}
    </div>
  )
}
