import styles from './ErrorState.module.css'

interface ErrorStateProps {
  title: string
  description?: string
  onRetry?: () => void
  compact?: boolean
}

export function ErrorState({ title, description, onRetry, compact }: ErrorStateProps) {
  return (
    <div className={`${styles.root} ${compact ? styles.compact : ''}`} role="alert">
      <div className={styles.icon} aria-hidden="true">
        !
      </div>
      <div className={styles.body}>
        <p className={styles.title}>{title}</p>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>
      {onRetry ? (
        <button type="button" className={styles.retry} onClick={onRetry}>
          Újra
        </button>
      ) : null}
    </div>
  )
}
