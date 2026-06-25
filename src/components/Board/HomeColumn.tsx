import type { PlayerColor } from '@/types/player'
import Cell from './Cell'

interface Props {
  color: PlayerColor
}

// Renders the 5 home-column cells. Layout is handled by Board's grid placement.
export default function HomeColumn({ color }: Props) {
  return (
    <>
      {Array.from({ length: 5 }, (_, i) => (
        <Cell
          key={i}
          info={{ type: 'home-column', color, homeColumnIndex: i }}
        />
      ))}
    </>
  )
}
