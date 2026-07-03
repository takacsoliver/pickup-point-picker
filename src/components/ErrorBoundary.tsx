import { Component, type ErrorInfo, type ReactNode } from 'react'
import styles from './ErrorBoundary.module.css'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Váratlan hiba a felületen:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.fallback} role="alert">
          <p className={styles.title}>Váratlan hiba történt.</p>
          <button type="button" className={styles.button} onClick={() => window.location.reload()}>
            Újratöltés
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
