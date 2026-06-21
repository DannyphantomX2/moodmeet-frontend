import { useEffect, useState } from 'react'
import { UserPlus, Trash2, X, Check } from 'lucide-react'
import { listParticipants, createParticipant, deleteParticipant } from '../utils/api'

const STATUS_MAP = {
  available: { emoji: '😊', label: 'Calm',    bg: '#e6f7ee', color: '#1d6f42' },
  stressed:  { emoji: '😓', label: 'Stressed', bg: '#fff4e0', color: '#995a00' },
  focused:   { emoji: '🤔', label: 'Focused',  bg: '#eeedfe', color: '#534ab7' },
}

const AVATAR_COLORS = {
  blue:   { bg: '#e6f1fb', color: '#185fa5' },
  teal:   { bg: '#e1f5ee', color: '#0f6e56' },
  purple: { bg: '#eeedfe', color: '#534ab7' },
  coral:  { bg: '#faece7', color: '#993c1d' },
  green:  { bg: '#e6f7ee', color: '#1d6f42' },
  orange: { bg: '#fff4e0', color: '#995a00' },
}

export default function ParticipantList() {
  const [participants, setParticipants] = useState([])
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = () =>
    listParticipants().then(r => setParticipants(r.data)).catch(() => {})

  useEffect(() => { load() }, [])

  const handleAdd = async () => {
    if (!name.trim() || !role.trim()) { setError('Both fields required'); return }
    setSaving(true)
    setError('')
    try {
      await createParticipant({ name: name.trim(), role: role.trim() })
      setName(''); setRole(''); setAdding(false)
      load()
    } catch {
      setError('Could not save. Is the backend running?')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteParticipant(id)
      setParticipants(prev => prev.filter(p => p.id !== id))
    } catch {}
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <p style={{ fontSize: 11, fontWeight: 500, textTransform: 'uppercase',
          letterSpacing: '0.05em', color: '#999' }}>
          Participants
        </p>
        <button onClick={() => { setAdding(a => !a); setError('') }}
          style={{ background: 'none', border: 'none', cursor: 'pointer',
            color: adding ? '#e24b4a' : '#534ab7', display: 'flex', alignItems: 'center',
            gap: 4, fontSize: 12, fontWeight: 500, padding: '2px 6px',
            borderRadius: 6, transition: 'background 0.12s' }}
          title={adding ? 'Cancel' : 'Add participant'}>
          {adding ? <X size={13} /> : <UserPlus size={13} />}
          {adding ? 'Cancel' : 'Add'}
        </button>
      </div>

      {/* Add form */}
      {adding && (
        <div style={{ background: '#f8f8f7', borderRadius: 8, padding: 10,
          marginBottom: 10, border: '1px solid #e8e8e6' }}>
          <input
            placeholder="Full name"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            style={inputStyle}
          />
          <input
            placeholder="Role (e.g. Designer)"
            value={role}
            onChange={e => setRole(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            style={{ ...inputStyle, marginTop: 6 }}
          />
          {error && <p style={{ fontSize: 11, color: '#e24b4a', marginTop: 4 }}>{error}</p>}
          <button onClick={handleAdd} disabled={saving}
            style={{ marginTop: 8, width: '100%', background: '#1a1a18', color: '#fff',
              border: 'none', borderRadius: 6, padding: '7px 0', fontSize: 12,
              fontWeight: 500, cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.6 : 1, display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 6, fontFamily: 'inherit' }}>
            <Check size={13} /> {saving ? 'Saving…' : 'Add participant'}
          </button>
        </div>
      )}

      {/* Empty state */}
      {participants.length === 0 && !adding && (
        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <p style={{ fontSize: 12, color: '#bbb' }}>No participants yet.</p>
          <p style={{ fontSize: 11, color: '#ccc', marginTop: 2 }}>Click Add to get started.</p>
        </div>
      )}

      {/* List */}
      {participants.map(p => {
        const av = AVATAR_COLORS[p.color] || AVATAR_COLORS.blue
        const st = STATUS_MAP[p.status] || STATUS_MAP.available
        return (
          <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8,
            padding: '7px 0', borderBottom: '1px solid #f0f0ee' }}
            className="participant-row">
            <div style={{ width: 30, height: 30, borderRadius: '50%',
              background: av.bg, color: av.color, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
              {p.initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#1a1a18',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {p.name}
              </div>
              <div style={{ fontSize: 11, color: '#999' }}>{p.role}</div>
            </div>
            <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 10,
              background: st.bg, color: st.color, whiteSpace: 'nowrap', flexShrink: 0 }}>
              {st.emoji} {st.label}
            </span>
            <button onClick={() => handleDelete(p.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer',
                color: '#ccc', padding: 2, borderRadius: 4, display: 'flex',
                flexShrink: 0, transition: 'color 0.12s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#e24b4a'}
              onMouseLeave={e => e.currentTarget.style.color = '#ccc'}
              title="Remove">
              <Trash2 size={12} />
            </button>
          </div>
        )
      })}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '7px 10px', border: '1px solid #ddd',
  borderRadius: 6, fontSize: 12, fontFamily: 'inherit',
  color: '#1a1a18', background: '#fff', outline: 'none',
}
