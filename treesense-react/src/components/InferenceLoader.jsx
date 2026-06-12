import styles from './InferenceLoader.module.css'

const STAGES = [
  'Loading model…',
  'Preprocessing image…',
  'Detecting canopies…',
  'Counting detections…',
]

export default function InferenceLoader({ stage = 0, visible = false }) {
  if (!visible) return null

  return (
    <div className={styles.overlay} aria-live="polite" aria-label="Inference in progress" role="status">
      <div className={styles.card}>
        <div className={styles.ring}>
          <div className={styles.ringInner} />
        </div>
        <p className={styles.label}>{STAGES[Math.min(stage, STAGES.length - 1)]}</p>
        <p className={styles.sub}>Usually takes 3–8 seconds</p>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${((stage + 1) / STAGES.length) * 100}%` }}
          />
        </div>
        <div className={styles.stages}>
          {STAGES.map((s, i) => (
            <div
              key={i}
              className={`${styles.stageDot} ${i < stage ? styles.stageDone : ''} ${i === stage ? styles.stageCurrent : ''}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
