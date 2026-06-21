import { useState, useRef, useEffect } from 'react'
import { Upload, Video, Mic, FileVideo, CheckCircle, AlertCircle, Loader, Trash2, Clock } from 'lucide-react'
import { uploadSession, listSessions, deleteSession } from '../utils/api'
import EmotionBars from '../components/EmotionBars'
import styles from './Page.module.css'

const SCORE_COLOR = s => s >= 75 ? '#1d9e75' : s >= 50 ? '#ef9f27' : '#e24b4a'
const fmt = d => new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

export default function AnalyzePage() {
  const [dragging, setDragging]   = useState(false)
  const [file, setFile]           = useState(null)
  const [progress, setProgress]   = useState(0)
  const [status, setStatus]       = useState('idle')
  const [result, setResult]       = useState(null)
  const [error, setError]         = useState('')
  const [sessions, setSessions]   = useState([])
  const [expanded, setExpanded]   = useState(null)
  const inputRef = useRef()

  const loadSessions = () =>
    listSessions().then(r => setSessions(r.data)).catch(() => {})

  useEffect(() => { loadSessions() }, [])

  const handleFile = f => { if (!f) return; setFile(f); setStatus('idle'); setResult(null) }

  const handleAnalyze = async () => {
    if (!file) return
    setStatus('uploading'); setProgress(0); setError('')
    try {
      const res = await uploadSession(file, p => setProgress(p))
      setResult(res.data); setStatus('done'); setFile(null)
      loadSessions()
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Is the backend running?')
      setStatus('error')
    }
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    await deleteSession(id).catch(() => {})
    setSessions(prev => prev.filter(s => s.id !== id))
    if (expanded === id) setExpanded(null)
    if (result?.id === id) setResult(null)
  }

  return (
    <div className={styles.page}>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.title}>Analyze session</h1>
          <p className={styles.sub}>Upload a video or audio recording to detect emotions</p>
        </div>
        {file && status === 'idle' && (
          <button className={styles.btnPrimary} onClick={handleAnalyze}>
            <Video size={14} /> Run analysis
          </button>
        )}
        {status === 'uploading' && (
          <span className={styles.badge} style={{ background: '#eeedfe', color: '#534ab7' }}>
            <Loader size={12} className={styles.spin} style={{ marginRight: 6 }} /> Analyzing…
          </span>
        )}
      </div>

      <div className={styles.content}>
        {/* Upload zone */}
        <div
          className={`${styles.uploadZone} ${dragging ? styles.dragOver : ''}`}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
          onClick={() => inputRef.current.click()}
        >
          <input ref={inputRef} type="file"
            accept="video/mp4,video/quicktime,video/webm,audio/mpeg,audio/wav,audio/ogg"
            style={{ display: 'none' }}
            onChange={e => handleFile(e.target.files[0])} />
          {file ? (
            <>
              <FileVideo size={28} color="#534ab7" />
              <p style={{ fontSize: 14, fontWeight: 500, marginTop: 8 }}>{file.name}</p>
              <p style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                {(file.size / 1024 / 1024).toFixed(1)} MB · Click to change
              </p>
            </>
          ) : (
            <>
              <Upload size={28} color="#bbb" />
              <p style={{ fontSize: 14, color: '#666', marginTop: 8, fontWeight: 500 }}>
                Drop video or audio here
              </p>
              <p style={{ fontSize: 12, color: '#aaa', marginTop: 4 }}>
                .mp4 .mov .webm .mp3 .wav — max 500 MB
              </p>
            </>
          )}
        </div>

        {/* Progress */}
        {status === 'uploading' && (
          <div className={styles.card}>
            <p style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>Uploading and analyzing… {progress}%</p>
            <div style={{ height: 6, background: '#f0f0ee', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: '#534ab7',
                borderRadius: 4, transition: 'width 0.3s' }} />
            </div>
          </div>
        )}

        {/* Error */}
        {status === 'error' && (
          <div className={styles.card} style={{ borderColor: '#fcd5d5', background: '#fff8f8' }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <AlertCircle size={16} color="#e24b4a" style={{ flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: 13, color: '#a32d2d' }}>{error}</p>
            </div>
          </div>
        )}

        {/* Latest result */}
        {status === 'done' && result && (
          <div className={styles.card} style={{ borderColor: '#d4edda', background: '#f6fff9' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <CheckCircle size={16} color="#1d9e75" />
              <span style={{ fontSize: 13, fontWeight: 500, color: '#1d9e75' }}>Analysis complete</span>
              <span style={{ marginLeft: 'auto', fontSize: 22, fontWeight: 600,
                color: SCORE_COLOR(result.session_score) }}>
                {result.session_score}
              </span>
              <span style={{ fontSize: 11, color: '#999' }}>/ 100</span>
            </div>
            <div className={styles.grid2}>
              <div>
                <p className={styles.cardLabel}><Video size={12} style={{ marginRight: 5, verticalAlign: 'middle' }} />Facial</p>
                <EmotionBars emotions={result.video_emotions} />
              </div>
              <div>
                <p className={styles.cardLabel}><Mic size={12} style={{ marginRight: 5, verticalAlign: 'middle' }} />Voice</p>
                <EmotionBars emotions={result.audio_emotions} />
              </div>
            </div>
          </div>
        )}

        {/* Session history */}
        {sessions.length > 0 && (
          <div className={styles.card}>
            <p className={styles.cardLabel}>Session history ({sessions.length})</p>
            {sessions.map(s => (
              <div key={s.id}>
                <div onClick={() => setExpanded(expanded === s.id ? null : s.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 0', borderBottom: '1px solid #f0f0ee',
                    cursor: 'pointer', transition: 'background 0.1s' }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8,
                    background: '#f3f3f1', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', flexShrink: 0 }}>
                    {s.file_type?.startsWith('video') ? <Video size={15} color="#666" /> : <Mic size={15} color="#666" />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 500, color: '#1a1a18',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {s.filename || 'Unnamed session'}
                    </p>
                    <p style={{ fontSize: 11, color: '#999', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={10} /> {s.created_at ? fmt(s.created_at) : 'Unknown date'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <div style={{ width: 36, height: 5, background: '#f0f0ee', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ width: `${s.session_score}%`, height: '100%',
                        background: SCORE_COLOR(s.session_score), borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 600, width: 24,
                      color: SCORE_COLOR(s.session_score) }}>{s.session_score}</span>
                    <button onClick={e => handleDelete(s.id, e)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer',
                        color: '#ccc', padding: 3, borderRadius: 4 }}
                      onMouseEnter={e => e.currentTarget.style.color = '#e24b4a'}
                      onMouseLeave={e => e.currentTarget.style.color = '#ccc'}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                {expanded === s.id && (
                  <div style={{ padding: '12px 0 4px', display: 'grid',
                    gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <p className={styles.cardLabel}>Facial signals</p>
                      <EmotionBars emotions={s.video_emotions} />
                    </div>
                    <div>
                      <p className={styles.cardLabel}>Voice signals</p>
                      <EmotionBars emotions={s.audio_emotions} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
