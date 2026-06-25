import type { CellInfo } from '@/utils/boardGeometry'
import styles from './Cell.module.css'

interface Props {
  info: CellInfo
  isHighlighted?: boolean
  children?: React.ReactNode
}

export default function Cell({ info, isHighlighted, children }: Props) {
  const cls = [
    styles.cell,
    styles[info.type],
    info.color ? styles[`color-${info.color}`] : '',
    isHighlighted ? styles.highlighted : '',
  ].filter(Boolean).join(' ')

  return (
    <div className={cls} data-track={info.trackIndex}>
      {info.type === 'track-safe' && <span className={styles.star} aria-hidden>★</span>}
      {children}
    </div>
  )
}
