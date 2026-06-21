import { useState, useRef } from 'react'
import { Upload, FileVideo, Loader, AlertCircle, CheckCircle, ThumbsUp, ThumbsDown, Video as VideoIcon } from 'lucide-react'
import { analyzeAndRecommend, analyzeBlob, createScheduleSession, endScheduleSession } from '../utils/easaApi'
import CaptureRecorder from '../components/CaptureRecorder'
import styles from './Page.module.css'

const EMOTIONS = ['happy', 'neutral', 'surprise', 'sad', 'angry', 'fear', 'disgust']

const TIER_COLORS = {
  1: { color: '#e24b4a', bg: '#fdecec' },
  2: { color: '#ef9f27', bg: '#fff6e8' },
  3: { color: '#1d9e75', bg: '#e9f8f0' },
}

const SOURCE_TABS = [
  { id: 'live',   label: 'Live capture', Icon: VideoIcon },
  { id: 'upload', label: 'Upload file',  Icon: Upload },
  { id: 'manual', label: 'Manual',       Icon: AlertCircle },
]

export default function RecommendPage() {
  const [sourceTab, setSourceTab] = useState('live')
  const [file, setFile]           = useState(null)
  const [dragging, setDragging]   = useState(false)
  const [status, setStatus]       = useState('idle') // idle | loading | confirming | done | error
  const [result, setResult]       = useState(null)
  const [error, setError]         = useState('')
  const [session, setSession]     = useState(null)
  const [showEnd, setShowEnd]     = useState(false)
  const [productivity, setProductivity] = useState(3)
  const [wellbeing, setWellbeing] = useState(3)
  const inputRef = useRef()

  const runAnalysis = async (manualEmotion = null) => {
    setStatus('loading'); setError('')
    try {
      const res = await analyzeAndRecommend(manualEmotion ? null : file, manualEmotion)
      setResult(res.data)
      setStatus(res.data.requires_confirmation ? 'confirming' : 'done')
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Is the backend running?')
      setStatus('error')
    }
  }

  const runAnalysisOnBlob = async (blob, filename, mimeType) => {
    setStatus('loading'); setError('')
    try {
      const res = await analyzeBlob(blob, filename, mimeType)
      setResult(res.data)
      setStatus(res.data.requires_confirmation ? 'confirming' : 'done')
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Is the backend running?')
      setStatus('error')
    }
  }

  const handleRespond = async (accepted, overrideReason = null) => {
    try {
      const res = await createScheduleSession({
        detected_emotion: result.detected_emotion,
        recommended_tier: result.recommended_tier,
        task_ids: result.recommended_tasks.map(t => t.TaskID),
        user_accepted: accepted,
        override_reason: overrideReason,
      })
      setSession(res.data)
    } catch {
      setError('Could not save session response.')
    }
  }

  const handleEndSession = async () => {
    if (!session) return
    await endScheduleSession(session.SessionID, {
      self_reported_productivity: productivity,
      self_reported_wellbeing: wellbeing,
    }).catch(() => {})
    setShowEnd(false)
    setSession(null)
    setResult(null)
    setStatus('idle')
    setFile(null)
  }

  const reset = () => {
    setStatus('idle'); setResult(null); setError(''); setFile(null)
  }

  const tierStyle = result ? (TIER_COLORS[result.recommended_tier] || TIER_COLORS[2]) : null

  return (
    <div className={styles.page}>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.title}>Get recommendation</h1>
          <p className={styles.sub}>Detect your emotional state and get an ATCM-ranked task list</p>
        </div>
      </div>

      <div className={styles.content}>
        {status === 'idle' && (
          <>
            <div style={{ display: 'flex', gap: 6, background: '#f0f0ee', padding: 4,
              borderRadius: 10, width: 'fit-content' }}>
              {SOURCE_TABS.map(({ id, label, Icon }) => (
                <button key={id} onClick={() => setSourceTab(id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '7px 14px', borderRadius: 7, border: 'none',
                    background: sourceTab === id ? '#fff' : 'transparent',
                    color: sourceTab === id ? '#1a1a18' : '#999',
                    fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
                    boxShadow: sourceTab === id ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                  }}>
                  <Icon size={14} /> {label}
                </button>
              ))}
            </div>

            {sourceTab === 'live' && (
              <div className={styles.card} style={{ padding: 0, overflow: 'hidden' }}>
                <CaptureRecorder
                  onRecorded={runAnalysisOnBlob}
                  onCancel={() => setSourceTab('manual')}
                />
              </div>
            )}

            {sourceTab === 'upload' && (
              <>
                <div
                  className={`${styles.uploadZone} ${dragging ? styles.dragOver : ''}`}
                  onDragOver={e => { e.preventDefault(); setDragging(true) }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={e => { e.preventDefault(); setDragging(false); setFile(e.dataTransfer.files[0]) }}
                  onClick={() => inputRef.current.click()}
                >
                  <input ref={inputRef} type="file"
                    accept="video/mp4,video/quicktime,video/webm,audio/mpeg,audio/wav,audio/ogg"
                    style={{ display: 'none' }}
                    onChange={e => setFile(e.target.files[0])} />
                  {file ? (
                    <>
                      <FileVideo size={28} color="#534ab7" />
                      <p style={{ fontSize: 14, fontWeight: 500, marginTop: 8 }}>{file.name}</p>
                      <p style={{ fontSize: 12, color: '#999', marginTop: 4 }}>Click to change</p>
                    </>
                  ) : (
                    <>
                      <Upload size={28} color="#bbb" />
                      <p style={{ fontSize: 14, color: '#666', marginTop: 8, fontWeight: 500 }}>
                        Drop a video or audio recording
                      </p>
                      <p style={{ fontSize: 12, color: '#aaa', marginTop: 4 }}>FER + SER fusion analysis</p>
                    </>
                  )}
                </div>
                {file && (
                  <button className={styles.btnPrimary} onClick={() => runAnalysis()} style={{ alignSelf: 'flex-start' }}>
                    Analyze and recommend tasks
                  </button>
                )}
              </>
            )}

            {sourceTab === 'manual' && (
              <div className={styles.card}>
                <p className={styles.cardLabel}>Select your emotional state manually</p>
                <p style={{ fontSize: 12, color: '#999', marginBottom: 12 }}>
                  Used when camera/mic access is denied (manual mode, per system design)
                </p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {EMOTIONS.map(e => (
                    <button key={e} onClick={() => runAnalysis(e)}
                      style={{ padding: '8px 14px', borderRadius: 20, border: '1px solid #e0e0de',
                        background: '#fff', fontSize: 13, cursor: 'pointer', textTransform: 'capitalize',
                        fontFamily: 'inherit' }}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {status === 'loading' && (
          <div className={styles.card} style={{ textAlign: 'center', padding: 32 }}>
            <Loader size={24} className={styles.spin} color="#534ab7" />
            <p style={{ fontSize: 13, color: '#666', marginTop: 12 }}>Analyzing emotional state…</p>
          </div>
        )}

        {status === 'error' && (
          <div className={styles.card} style={{ borderColor: '#fcd5d5', background: '#fff8f8' }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <AlertCircle size={16} color="#e24b4a" style={{ flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: 13, color: '#a32d2d' }}>{error}</p>
            </div>
            <button onClick={reset} className={styles.btnPrimary} style={{ marginTop: 12 }}>Try again</button>
          </div>
        )}

        {status === 'confirming' && result && (
          <div className={styles.card} style={{ borderColor: '#fde9c8', background: '#fffbf2' }}>
            <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
              <AlertCircle size={16} color="#ba7517" style={{ flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: 13, color: '#7a5208' }}>
                Confidence ({Math.round(result.fused_confidence * 100)}%) is below the 70% threshold.
                Please confirm your actual emotional state:
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {EMOTIONS.map(e => (
                <button key={e} onClick={() => runAnalysis(e)}
                  style={{ padding: '8px 14px', borderRadius: 20,
                    border: e === result.detected_emotion ? '2px solid #534ab7' : '1px solid #e0e0de',
                    background: '#fff', fontSize: 13, cursor: 'pointer', textTransform: 'capitalize',
                    fontFamily: 'inherit' }}>
                  {e}
                </button>
              ))}
            </div>
          </div>
        )}

        {status === 'done' && result && (
          <>
            <div className={styles.card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, color: '#999' }}>Detected emotion</span>
                <span style={{ fontSize: 16, fontWeight: 600, textTransform: 'capitalize' }}>
                  {result.detected_emotion}
                </span>
                <span style={{ fontSize: 12, color: '#999' }}>
                  ({Math.round(result.fused_confidence * 100)}% confidence, {result.fusion_source})
                </span>
              </div>
              <div style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '6px 14px', borderRadius: 20, background: tierStyle.bg, color: tierStyle.color,
                fontSize: 13, fontWeight: 600 }}>
                Tier {result.recommended_tier} · {result.tier_label}
              </div>
              <p style={{ fontSize: 12, color: '#999', marginTop: 8 }}>{result.tier_description}</p>
            </div>

            <div className={styles.card}>
              <p className={styles.cardLabel}>Recommended tasks ({result.recommended_tasks.length})</p>
              {result.recommended_tasks.length === 0 && (
                <p style={{ fontSize: 13, color: '#999' }}>No matching tasks. Add tasks on the Tasks page.</p>
              )}
              {result.recommended_tasks.map((t, i) => (
                <div key={t.TaskID} style={{ display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 0', borderBottom: '1px solid #f0f0ee' }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#534ab7', width: 20 }}>{i + 1}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 14, fontWeight: 500 }}>{t.TaskName}</p>
                    <p style={{ fontSize: 12, color: '#999' }}>{t.EstimatedDuration} min</p>
                  </div>
                </div>
              ))}
            </div>

            {!session && (
              <div className={styles.card} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button onClick={() => handleRespond(true)}
                  style={{ flex: 1, minWidth: 160, padding: '10px', border: 'none', borderRadius: 9,
                    background: '#1d9e75', color: '#fff', fontSize: 13, fontWeight: 500,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: 6, fontFamily: 'inherit' }}>
                  <ThumbsUp size={14} /> Accept recommendation
                </button>
                <button onClick={() => handleRespond(false, 'User chose to work on something else')}
                  style={{ flex: 1, minWidth: 160, padding: '10px', border: '1px solid #e0e0de', borderRadius: 9,
                    background: '#fff', color: '#666', fontSize: 13, fontWeight: 500,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: 6, fontFamily: 'inherit' }}>
                  <ThumbsDown size={14} /> Override
                </button>
              </div>
            )}

            {session && !showEnd && (
              <div className={styles.card} style={{ borderColor: '#c3e6cb', background: '#f6fff9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <CheckCircle size={18} color="#1d9e75" />
                  <p style={{ fontSize: 13, color: '#1a1a18' }}>
                    Session logged. {session.UserAccepted ? 'Recommendation accepted.' : 'Override recorded.'}
                  </p>
                  <button onClick={() => setShowEnd(true)} className={styles.btnPrimary} style={{ marginLeft: 'auto' }}>
                    End session
                  </button>
                </div>
              </div>
            )}

            {showEnd && (
              <div className={styles.card}>
                <p className={styles.cardLabel}>How did it go?</p>
                <RatingRow label="Self-reported productivity" value={productivity} onChange={setProductivity} />
                <RatingRow label="Self-reported wellbeing" value={wellbeing} onChange={setWellbeing} />
                <button onClick={handleEndSession} className={styles.btnPrimary} style={{ marginTop: 12 }}>
                  Submit and finish
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function RatingRow({ label, value, onChange }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <p style={{ fontSize: 13, color: '#666', marginBottom: 6 }}>{label}</p>
      <div style={{ display: 'flex', gap: 6 }}>
        {[1, 2, 3, 4, 5].map(n => (
          <button key={n} onClick={() => onChange(n)}
            style={{ width: 36, height: 36, borderRadius: 8,
              border: n === value ? '2px solid #534ab7' : '1px solid #e0e0de',
              background: n === value ? '#f3f0ff' : '#fff',
              color: n === value ? '#534ab7' : '#999',
              fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}
