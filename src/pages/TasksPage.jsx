import { useState, useEffect } from 'react'
import { Plus, Trash2, CheckCircle2, Circle, Clock, X, Check, ListChecks } from 'lucide-react'
import { listTasks, createTask, updateTask, deleteTask } from '../utils/easaApi'
import { SkeletonList } from '../components/Skeleton'
import styles from './Page.module.css'

const TIER_INFO = {
  1: { label: 'High Demand',   color: '#e24b4a', bg: '#fdecec' },
  2: { label: 'Medium Demand', color: '#ef9f27', bg: '#fff6e8' },
  3: { label: 'Low / Restorative', color: '#1d9e75', bg: '#e9f8f0' },
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([])
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [duration, setDuration] = useState(30)
  const [tier, setTier] = useState(2)
  const [deadline, setDeadline] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = () =>
    listTasks().then(r => setTasks(r.data)).catch(() => setError('Could not reach backend.')).finally(() => setLoading(false))

  useEffect(() => {
    load()
  }, [])

  const handleAdd = async () => {
    if (!name.trim()) { setError('Task name required'); return }
    setError(''); setSaving(true)
    try {
      await createTask({
        task_name: name.trim(),
        estimated_duration: Number(duration) || 30,
        default_tier: Number(tier),
        deadline: deadline ? new Date(deadline).toISOString() : null,
      })
      setName(''); setDuration(30); setTier(2); setDeadline(''); setAdding(false)
      load()
    } catch {
      setError('Could not save task. Is the backend running?')
    } finally {
      setSaving(false)
    }
  }

  const toggleComplete = async (task) => {
    await updateTask(task.TaskID, { completion_status: !task.CompletionStatus }).catch(() => {})
    load()
  }

  const handleDelete = async (id) => {
    await deleteTask(id).catch(() => {})
    setTasks(prev => prev.filter(t => t.TaskID !== id))
  }

  return (
    <div className={styles.page}>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.title}>Tasks</h1>
          <p className={styles.sub}>Manage tasks with tier, duration, and deadline</p>
        </div>
        <button className={styles.btnPrimary} onClick={() => { setAdding(a => !a); setError('') }}>
          {adding ? <X size={14} /> : <Plus size={14} />}
          {adding ? 'Cancel' : 'Add task'}
        </button>
      </div>

      <div className={styles.content}>
        {adding && (
          <div className={styles.card}>
            <p className={styles.cardLabel}>New task</p>
            <input
              placeholder="Task name (e.g. Write thesis chapter 4)"
              value={name}
              onChange={e => setName(e.target.value)}
              style={inputStyle}
              autoFocus
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 10 }}>
              <div>
                <label style={labelStyle}>Duration (min)</label>
                <input type="number" min="5" value={duration}
                  onChange={e => setDuration(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Tier</label>
                <select value={tier} onChange={e => setTier(e.target.value)} style={inputStyle}>
                  <option value={1}>1 — High Demand</option>
                  <option value={2}>2 — Medium Demand</option>
                  <option value={3}>3 — Low / Restorative</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Deadline (optional)</label>
                <input type="datetime-local" value={deadline}
                  onChange={e => setDeadline(e.target.value)} style={inputStyle} />
              </div>
            </div>
            {error && <p style={{ fontSize: 12, color: '#e24b4a', marginTop: 8 }}>{error}</p>}
            <button onClick={handleAdd} disabled={saving} className={styles.btnPrimary} style={{ marginTop: 12 }}>
              <Check size={14} /> {saving ? 'Saving…' : 'Save task'}
            </button>
          </div>
        )}

        {loading && <SkeletonList rows={3} />}

        {!loading && tasks.length === 0 && !adding && (
          <div className={styles.emptyState}>
            <ListChecks size={36} color="#ccc" />
            <p className={styles.emptyTitle}>No tasks yet</p>
            <p className={styles.emptySub}>
              Add your first task with a tier and deadline. The ATCM engine will
              recommend it automatically based on your detected emotion.
            </p>
            <button className={styles.btnPrimary} onClick={() => setAdding(true)} style={{ marginTop: 6 }}>
              <Plus size={14} /> Add your first task
            </button>
          </div>
        )}

        {!loading && tasks.length > 0 && (
          <div className={styles.card}>
            <p className={styles.cardLabel}>All tasks ({tasks.length})</p>
            {tasks.map(t => {
              const info = TIER_INFO[t.DefaultTier] || TIER_INFO[2]
              return (
                <div key={t.TaskID} style={{ display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 0', borderBottom: '1px solid #f0f0ee',
                  opacity: t.CompletionStatus ? 0.5 : 1, flexWrap: 'wrap' }}>
                  <button onClick={() => toggleComplete(t)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#534ab7', flexShrink: 0 }}>
                    {t.CompletionStatus ? <CheckCircle2 size={20} /> : <Circle size={20} color="#ccc" />}
                  </button>
                  <div style={{ flex: 1, minWidth: 140 }}>
                    <p style={{ fontSize: 14, fontWeight: 500,
                      textDecoration: t.CompletionStatus ? 'line-through' : 'none' }}>
                      {t.TaskName}
                    </p>
                    <p style={{ fontSize: 12, color: '#999', marginTop: 2, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <span>{t.EstimatedDuration} min</span>
                      {t.Deadline && <span>Due {new Date(t.Deadline).toLocaleDateString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>}
                    </p>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 500, padding: '3px 10px',
                    borderRadius: 12, background: info.bg, color: info.color, flexShrink: 0 }}>
                    Tier {t.DefaultTier} · {info.label}
                  </span>
                  <button onClick={() => handleDelete(t.TaskID)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ccc', flexShrink: 0 }}
                    onMouseEnter={e => e.currentTarget.style.color = '#e24b4a'}
                    onMouseLeave={e => e.currentTarget.style.color = '#ccc'}>
                    <Trash2 size={14} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '9px 12px', border: '1px solid #e0e0de',
  borderRadius: 8, fontSize: 13, fontFamily: 'inherit', color: '#1a1a18',
  background: '#fff', outline: 'none', boxSizing: 'border-box',
}
const labelStyle = { fontSize: 11, fontWeight: 500, color: '#999', display: 'block', marginBottom: 4 }
