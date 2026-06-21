import styles from '../pages/Page.module.css'

export function SkeletonStats({ count = 3 }) {
  return (
    <div className={styles.statsRow}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`${styles.skeleton} ${styles.skeletonStat}`} />
      ))}
    </div>
  )
}

export function SkeletonList({ rows = 4 }) {
  return (
    <div className={styles.card}>
      <div className={`${styles.skeleton} ${styles.skeletonLine}`} style={{ width: 120, height: 10 }} />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={`${styles.skeleton} ${styles.skeletonCard}`} />
      ))}
    </div>
  )
}

export function SkeletonText({ width = '100%', height = 12 }) {
  return <div className={styles.skeleton} style={{ width, height, borderRadius: 6 }} />
}
