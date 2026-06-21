import { useEffect, useState } from 'react'
import { BarChart2, Loader } from 'lucide-react'
import { listSessions, listParticipants } from '../utils/api'
import EmotionBars from '../components/EmotionBars'
import styles from './Page.module.css'

export default function InsightsPage() {
  const [sessions, setSessions] = useState([])
  const [participants, setParticipants] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([listSessions(), listParticipants()])
      .then(([s, p]) => {
        setSessions(s.data)
        setParticipants(p.data)
      })
      .finally(() => setLoading(false))
  }, [])

  // Aggregate video + audio emotions across all sessions
  const aggregated = { video: {}, audio: {} }
  sessions.forEach(s => {
    Object.entries(s.video_emotions || {}).forEach(([k, v]) => {
      aggregated.video[k] = (aggregated.video[k] || 0) + v
    })
    Object.entries(s.audio_emotions || {}).forEach(([k, v]) => {
      aggregated.audio[k] = (aggregated.audio[k] || 0) + v
    })
  })

  // Normalise to percentages
  const normalise = obj => {
    const total = Object.values(obj).reduce((a, b) => a + b, 0) || 1
    return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, Math.round(v / total * 100)]))
  }

  return (
    <div className={styles.page}>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.title}>Team emotional insights</h1>
          <p className={styles.sub}>
            {sessions.length > 0
              ? `Aggregated from ${sessions.length} session${sessions.length > 1 ? 's' : ''}`
              : 'Analyze sessions to populate insights'}
          </p>
        </div>
      </div>

      <div className={styles.content}>
        {loading && (
          <div className={styles.emptyState}>
            <Loader size={24} className={styles.spin} color="#999" />
          </div>
        )}

        {!loading && sessions.length === 0 && (
          <div className={styles.emptyState}>
            <BarChart2 size={36} color="#ccc" />
            <p style={{ marginTop: 12, fontSize: 14, color: '#999' }}>
              No sessions analyzed yet. Upload a recording on the Analyze page.
            </p>
          </div>
        )}

        {!loading && sessions.length > 0 && (
          <>
            <div className={styles.grid2}>
              <div className={styles.card}>
                <p className={styles.cardLabel}>Video — facial signals</p>
                <EmotionBars emotions={normalise(aggregated.video)} />
              </div>
              <div className={styles.card}>
                <p className={styles.cardLabel}>Voice — tone signals</p>
                <EmotionBars emotions={normalise(aggregated.audio)} />
              </div>
            </div>

            <div className={styles.card}>
              <p className={styles.cardLabel}>Session quality scores</p>
              {sessions.map(s => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center',
                  gap: 12, marginBottom: 10 }}>
                  <span style={{ fontSize: 13, color: '#666', flex: 1,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {s.filename || s.id}
                  </span>
                  <div style={{ width: 120, height: 6, background: '#f0f0ee',
                    borderRadius: 3, overflow: 'hidden', flexShrink: 0 }}>
                    <div style={{ width: `${s.session_score}%`, height: '100%',
                      background: s.session_score >= 70 ? '#1d9e75' : '#ef9f27',
                      borderRadius: 3 }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 500, width: 28, textAlign: 'right',
                    color: s.session_score >= 70 ? '#1d9e75' : '#ba7517' }}>
                    {s.session_score}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Participants emotion state */}
        {!loading && participants.length > 0 && (
          <div className={styles.card}>
            <p className={styles.cardLabel}>Current participant states</p>
            {participants.map(p => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center',
                gap: 10, padding: '8px 0', borderBottom: '1px solid #f0f0ee' }}>
                <div style={{ width: 30, height: 30, borderRadius: '50%',
                  background: '#eeedfe', color: '#534ab7', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 600 }}>
                  {p.initials}
                </div>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{p.name}</span>
                  <span style={{ fontSize: 12, color: '#999', marginLeft: 8 }}>{p.role}</span>
                </div>
                <span style={{ fontSize: 12, color: '#666', textTransform: 'capitalize' }}>
                  {p.dominant_emotion}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
