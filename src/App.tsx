import { useState } from 'react'
import { PickupPointPicker } from '@/components/PickupPointPicker'
import styles from './App.module.css'

export function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <img src="/favicon.svg" alt="" width={24} height={24} />
          <span>Csomagpont-kereső</span>
        </div>
        <div className={styles.selection}>
          {selectedId ? (
            <>
              <span className={styles.selectionLabel}>Kiválasztott pont:</span>
              <code className={styles.selectionId}>{selectedId}</code>
            </>
          ) : (
            <span className={styles.selectionHint}>Válassz egy átvételi pontot a térképen</span>
          )}
        </div>
      </header>

      <main className={styles.main}>
        <PickupPointPicker onSelectionChange={setSelectedId} />
      </main>
    </div>
  )
}
