import { useEffect, useState, useRef } from 'react'
import { Activity, TrendingUp, Smile } from 'lucide-react'
import { getReport } from '../utils/easaApi'
import styles from './Page.module.css'

const EMOTION_COLOR = {
  happy: '#1d9e75', neutral: '#888780', surprise: '#534ab7',
  sad: '#6b7280', angry: '#e24b4a', fear: '#ef9f27', disgust: '#a32d2d',
}

// Map emotions to a numeric "valence" axis so a single line chart can show
// the emotional trajectory over time (Russell's Circumplex inspired: high
// valence = happy/surprise, low = sad/angry/fear/disgust, mid = neutral).
const VALENCE = { happy: 3, surprise: 2, neutral: 1, disgust: -1, fear: -2, sad: -2, angry: -3 }

export default function ReportPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const canvasRef = useRef(null)
  const chartRef = useRef(null)

  useEffect(() => {
    getReport().then(r => setData(r.data)).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!data || data.emotional_timeline.length === 0 || !canvasRef.current) return

    let ChartJS
    let mounted = true

    import('chart.js').then((mod) => {
      if (!mounted) return
      const { Chart, LineController, LineElement, PointElement, LinearScale,
        CategoryScale, Tooltip, Filler } = mod
      Chart.register(LineController, LineElement, PointElement, LinearScale,
        CategoryScale, Tooltip, Filler)
      ChartJS = Chart

      if (chartRef.current) chartRef.current.destroy()

      const timeline = data.emotional_timeline
      const labels = timeline.map(e =>
        new Date(e.timestamp).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }))
      const valences = timeline.map(e => VALENCE[e.emotion] ?? 0)
      const pointColors = timeline.map(e => EMOTION_COLOR[e.emotion] || '#888')

      chartRef.current = new ChartJS(canvasRef.current, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Emotional valence',
            data: valences,
            borderColor: '#534ab7',
            backgroundColor: 'rgba(83,74,183,0.08)',
            pointBackgroundColor: pointColors,
            pointBorderColor: pointColors,
            pointRadius: 5,
            pointHoverRadius: 7,
            tension: 0.35,
            fill: true,
            borderWidth: 2,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  const entry = timeline[ctx.dataIndex]
                  return `${entry.emotion} (${Math.round(entry.confidence * 100)}% · ${entry.source})`
                },
              },
            },
          },
          scales: {
            y: {
              min: -3.5, max: 3.5,
              ticks: {
                stepSize: 1,
                callback: (val) => {
                  const map = { 3: 'Happy', 2: 'Surprised', 1: 'Neutral', 0: '',
                    '-1': 'Disgust', '-2': 'Sad/Fear', '-3': 'Angry' }
                  return map[val] ?? ''
                },
                color: '#999', font: { size: 11 },
              },
              grid: { color: '#f0f0ee' },
            },
            x: {
              ticks: { color: '#999', font: { size: 11 }, maxRotation: 0, autoSkip: true },
              grid: { display: false },
            },
          },
        },
      })
    })

    return () => { mounted = false; if (chartRef.current) chartRef.current.destroy() }
  }, [data])

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.content}><p style={{ fontSize: 13, color: '#999' }}>Loading report…</p></div>
      </div>
    )
  }

  if (!data || data.emotional_timeline.length === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.topbar}>
          <div><h1 className={styles.title}>Session report</h1></div>
        </div>
        <div className={styles.emptyState}>
          <Activity size={36} color="#ccc" />
          <p style={{ fontSize: 14, color: '#999' }}>
            No data yet. Run an analysis on the "Get recommendation" page first.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.title}>Session report</h1>
          <p className={styles.sub}>Emotional timeline and schedule adherence</p>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.statsRow}>
          <div className={styles.stat}>
            <div className={styles.statVal} style={{ color: '#534ab7' }}>
              {data.adherence_rate != null ? `${data.adherence_rate}%` : '—'}
            </div>
            <div className={styles.statLbl}>Schedule adherence</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statVal}>{data.total_sessions}</div>
            <div className={styles.statLbl}>Total sessions</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statVal} style={{ color: '#1d9e75' }}>
              {data.avg_self_reported_wellbeing != null ? `${data.avg_self_reported_wellbeing}/5` : '—'}
            </div>
            <div className={styles.statLbl}>Avg wellbeing</div>
          </div>
        </div>

        <div className={styles.card}>
          <p className={styles.cardLabel}>
            <Activity size={13} style={{ marginRight: 6, verticalAlign: 'middle' }} />
            Emotional timeline
          </p>
          <div style={{ height: 240, position: 'relative' }}>
            <canvas ref={canvasRef} />
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 14, flexWrap: 'wrap' }}>
            {Object.entries(EMOTION_COLOR).map(([emotion, color]) => (
              <div key={emotion} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
                <span style={{ fontSize: 11, color: '#999', textTransform: 'capitalize' }}>{emotion}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.card}>
          <p className={styles.cardLabel}>
            <TrendingUp size={13} style={{ marginRight: 6, verticalAlign: 'middle' }} />
            Avg self-reported productivity
          </p>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#1a1a18' }}>
            {data.avg_self_reported_productivity != null ? `${data.avg_self_reported_productivity} / 5` : 'No data yet'}
          </div>
        </div>

        <div className={styles.card}>
          <p className={styles.cardLabel}>
            <Smile size={13} style={{ marginRight: 6, verticalAlign: 'middle' }} />
            Detection log ({data.emotional_timeline.length} entries)
          </p>
          {data.emotional_timeline.slice().reverse().map((entry, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 0', borderBottom: '1px solid #f0f0ee' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%',
                background: EMOTION_COLOR[entry.emotion] || '#888', flexShrink: 0 }} />
              <span style={{ fontSize: 13, fontWeight: 500, textTransform: 'capitalize', width: 80 }}>
                {entry.emotion}
              </span>
              <span style={{ fontSize: 12, color: '#999', flex: 1 }}>
                {new Date(entry.timestamp).toLocaleString('en', {
                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </span>
              <span style={{ fontSize: 11, color: '#bbb', textTransform: 'capitalize' }}>{entry.source}</span>
              <span style={{ fontSize: 12, fontWeight: 500, color: '#534ab7', width: 40, textAlign: 'right' }}>
                {Math.round(entry.confidence * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
