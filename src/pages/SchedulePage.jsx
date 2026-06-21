import { useState } from 'react'
import { Calendar, Star, TrendingUp, Clock, Users, Lightbulb, Loader, CheckCircle, X } from 'lucide-react'
import { recommendSlots } from '../utils/api'
import styles from './Page.module.css'

const ICON_MAP = { clock: Clock, 'heart-rate-monitor': TrendingUp, users: Users, bulb: Lightbulb }
const ICON_COLORS = { purple: '#534ab7', coral: '#993c1d', teal: '#0f6e56', yellow: '#ba7517' }

export default function SchedulePage() {
  const today = new Date().toISOString().split('T')[0]
  const [date, setDate]         = useState(today)
  const [loading, setLoading]   = useState(false)
  const [data, setData]         = useState(null)
  const [error, setError]       = useState('')
  const [selected, setSelected] = useState(null)
  const [booked, setBooked]     = useState(null)
  const [title, setTitle]       = useState('')
  const [showModal, setShowModal] = useState(false)

  const fetch = async () => {
    setLoading(true); setError(''); setSelected(null); setBooked(null)
    try {
      const res = await recommendSlots(date)
      setData(res.data)
      // Auto-select recommended slot
      const rec = res.data.slots.find(s => s.recommended)
      if (rec) setSelected(rec.id)
    } catch {
      setError('Could not reach backend. Make sure it is running on port 8000.')
    } finally {
      setLoading(false)
    }
  }

  const handleBook = () => {
    if (!selected) return
    setShowModal(true)
  }

  const confirmBook = () => {
    const slot = data.slots.find(s => s.id === selected)
    setBooked({ ...slot, title: title || 'Team Meeting', date })
    setShowModal(false)
    setTitle('')
  }

  const selectedSlot = data?.slots.find(s => s.id === selected)

  return (
    <div className={styles.page}>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.title}>Schedule meeting</h1>
          <p className={styles.sub}>AI-recommended slots based on team emotional state</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            className={styles.dateInput} />
          <button className={styles.btnPrimary} onClick={fetch} disabled={loading}>
            {loading ? <Loader size={14} className={styles.spin} /> : <Calendar size={14} />}
            Get slots
          </button>
          {selected && data && (
            <button onClick={handleBook}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7,
                padding: '9px 18px', background: '#1d9e75', color: '#fff',
                border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 500,
                cursor: 'pointer', fontFamily: 'inherit' }}>
              <CheckCircle size={14} /> Book this slot
            </button>
          )}
        </div>
      </div>

      <div className={styles.content}>
        {error && (
          <div className={styles.card} style={{ borderColor: '#fcd5d5', background: '#fff8f8' }}>
            <p style={{ fontSize: 13, color: '#a32d2d' }}>{error}</p>
          </div>
        )}

        {/* Booked confirmation */}
        {booked && (
          <div className={styles.card} style={{ borderColor: '#c3e6cb', background: '#f6fff9' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CheckCircle size={20} color="#1d9e75" />
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#1a1a18' }}>
                  "{booked.title}" scheduled!
                </p>
                <p style={{ fontSize: 12, color: '#666', marginTop: 2 }}>
                  {new Date(booked.date).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}
                  {' · '}{booked.label}
                </p>
              </div>
              <button onClick={() => setBooked(null)}
                style={{ marginLeft: 'auto', background: 'none', border: 'none',
                  cursor: 'pointer', color: '#aaa' }}>
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {data && (
          <>
            <div className={styles.statsRow}>
              <div className={styles.stat}>
                <div className={styles.statVal} style={{ color: '#534ab7' }}>{data.team_readiness}%</div>
                <div className={styles.statLbl}>Team readiness</div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statVal}>{data.available_count} / {data.total_count}</div>
                <div className={styles.statLbl}>Emotionally available</div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statVal} style={{ color: '#ba7517' }}>
                  {new Date(data.date).toLocaleDateString('en', { weekday: 'short' })}
                </div>
                <div className={styles.statLbl}>Selected day</div>
              </div>
            </div>

            <div className={styles.card}>
              <p className={styles.cardLabel}>
                Time slots — click to select, then hit Book
              </p>
              {data.slots.map(slot => {
                const isSelected = selected === slot.id
                return (
                  <div key={slot.id}
                    onClick={() => setSelected(slot.id)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '13px 16px', borderRadius: 10, marginBottom: 8, cursor: 'pointer',
                      transition: 'all 0.15s', border: isSelected
                        ? '2px solid #534ab7'
                        : slot.recommended ? '1.5px solid #c5bff5' : '1px solid #ebebea',
                      background: isSelected ? '#f3f0ff' : slot.recommended ? '#fdfcff' : '#fff',
                      boxShadow: isSelected ? '0 0 0 3px rgba(83,74,183,0.1)' : 'none',
                    }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 14, fontWeight: 500 }}>{slot.label}</span>
                        {slot.recommended && (
                          <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10,
                            background: '#eeedfe', color: '#534ab7', fontWeight: 500,
                            display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Star size={10} /> Recommended
                          </span>
                        )}
                        {isSelected && !slot.recommended && (
                          <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10,
                            background: '#e6f7ee', color: '#1d6f42', fontWeight: 500 }}>
                            ✓ Selected
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: 12, color: '#999', marginTop: 3 }}>{slot.reason}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <div style={{ width: 48, height: 5, background: '#f0f0ee',
                        borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${slot.score}%`, height: '100%',
                          background: slot.score >= 80 ? '#1d9e75' : slot.score >= 60 ? '#ef9f27' : '#e24b4a',
                          borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 600, width: 28,
                        color: slot.score >= 80 ? '#1d9e75' : slot.score >= 60 ? '#ba7517' : '#a32d2d' }}>
                        {slot.score}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {data.insights?.length > 0 && (
              <div className={styles.card}>
                <p className={styles.cardLabel}>Scheduling insights</p>
                {data.insights.map((ins, i) => {
                  const Icon = ICON_MAP[ins.icon] || Lightbulb
                  const color = ICON_COLORS[ins.color] || '#534ab7'
                  return (
                    <div key={i} className={styles.insight}>
                      <Icon size={15} color={color} style={{ flexShrink: 0, marginTop: 2 }} />
                      <p style={{ fontSize: 13, color: '#555', lineHeight: 1.55 }}>{ins.text}</p>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}

        {!data && !error && !loading && (
          <div className={styles.emptyState}>
            <Calendar size={36} color="#ccc" />
            <p style={{ fontSize: 14, color: '#999' }}>
              Pick a date and click "Get slots" to see AI-recommended meeting times.
            </p>
          </div>
        )}
      </div>

      {/* Booking modal */}
      {showModal && selectedSlot && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 28,
            width: 380, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Confirm booking</h2>
            <p style={{ fontSize: 13, color: '#999', marginBottom: 20 }}>
              {new Date(date).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}
              {' · '}{selectedSlot.label}
            </p>
            <label style={{ fontSize: 12, fontWeight: 500, color: '#666', display: 'block', marginBottom: 6 }}>
              Meeting title
            </label>
            <input
              placeholder="e.g. Sprint planning, Team sync…"
              value={title}
              onChange={e => setTitle(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && confirmBook()}
              autoFocus
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #e0e0de',
                borderRadius: 9, fontSize: 13, fontFamily: 'inherit',
                outline: 'none', marginBottom: 20 }}
            />
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setShowModal(false)}
                style={{ flex: 1, padding: '10px', border: '1px solid #e0e0de',
                  borderRadius: 9, background: '#fff', fontSize: 13,
                  cursor: 'pointer', fontFamily: 'inherit' }}>
                Cancel
              </button>
              <button onClick={confirmBook}
                style={{ flex: 1, padding: '10px', border: 'none',
                  borderRadius: 9, background: '#534ab7', color: '#fff',
                  fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>
                Confirm booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
