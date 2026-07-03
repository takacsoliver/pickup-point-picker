import styles from './Spinner.module.css'

interface SpinnerProps {
  label?: string
  size?: number
}

export function Spinner({ label, size = 20 }: SpinnerProps) {
  return (
    <span className={styles.wrapper} role="status">
      <span className={styles.spinner} style={{ width: size, height: size }} aria-hidden="true" />
      {label ? (
        <span className={styles.label}>{label}</span>
      ) : (
        <span className="sr-only">Betöltés…</span>
      )}
    </span>
  )
}
