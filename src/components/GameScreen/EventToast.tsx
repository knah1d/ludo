import { useEffect } from 'react'
import { useUIStore } from '@/store/uiStore'
import styles from './EventToast.module.css'

const COLOR_LABEL: Record<string, string> = {
  red: 'Red', blue: 'Blue', green: 'Green', yellow: 'Yellow',
}

export default function EventToast() {
  const lastEvent = useUIStore((s) => s.lastEvent)
  const setLastEvent = useUIStore((s) => s.setLastEvent)

  useEffect(() => {
    if (!lastEvent) return
    const id = setTimeout(() => setLastEvent(null), 2500)
    return () => clearTimeout(id)
  }, [lastEvent, setLastEvent])

  if (!lastEvent) return null

  let message = ''
  if (lastEvent.type === 'TOKEN_CAPTURED') {
    const byColor = lastEvent.by.split('-')[0]!
    const capturedColor = lastEvent.captured.split('-')[0]!
    message = `${COLOR_LABEL[byColor]} captured ${COLOR_LABEL[capturedColor]}!`
  }

  if (!message) return null

  return (
    <div className={styles.toast} role="status" aria-live="polite">
      {message}
    </div>
  )
}
