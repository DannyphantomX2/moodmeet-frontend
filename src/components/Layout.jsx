import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Upload, Calendar, BarChart2, ListChecks, Sparkles, FileBarChart, Menu, X, LogOut } from 'lucide-react'
import ParticipantList from './ParticipantList'
import { useAuth } from '../context/AuthContext'
import styles from './Layout.module.css'

const atcmNav = [
  { to: '/tasks',     Icon: ListChecks,   label: 'Tasks' },
  { to: '/recommend', Icon: Sparkles,     label: 'Get recommendation' },
  { to: '/report',    Icon: FileBarChart, label: 'Session report' },
]

const meetingNav = [
  { to: '/analyze',  Icon: Upload,    label: 'Analyze session' },
  { to: '/schedule', Icon: Calendar,  label: 'Schedule meeting' },
  { to: '/insights', Icon: BarChart2, label: 'Team insights' },
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const close = () => setOpen(false)

  return (
    <div className={styles.app}>
      <div className={styles.mobileTopbar}>
        <button onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu size={22} />
        </button>
        <span className={styles.mobileBrandName}>MoodMeet</span>
      </div>

      {open && <div className={styles.overlay} onClick={close} />}

      <aside className={`${styles.sidebar} ${open ? styles.open : ''}`}>
        <div className={styles.brand}>
          <div className={styles.brandInner}>
            <div className={styles.brandIcon}>
              <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '-0.5px' }}>MM</span>
            </div>
            <span className={styles.brandName}>MoodMeet</span>
          </div>
          <button className={styles.closeBtn} onClick={close} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className={styles.nav}>
          <p className={styles.navLabel}>Emotion-aware tasks</p>
          {atcmNav.map(({ to, Icon, label }) => (
            <NavLink key={to} to={to} onClick={close}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}

          <p className={styles.navLabel} style={{ marginTop: 18 }}>Meeting scheduler</p>
          {meetingNav.map(({ to, Icon, label }) => (
            <NavLink key={to} to={to} onClick={close}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.participantSection}>
          <ParticipantList />
        </div>

        {user && (
          <div style={{ padding: '12px 18px 16px', borderTop: '1px solid #f0f0ee' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#eeedfe',
                color: '#534ab7', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
                {user.FullName?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 12, fontWeight: 500, color: '#1a1a18',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user.FullName}
                </p>
              </div>
              <button onClick={logout} title="Log out"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#bbb', flexShrink: 0 }}
                onMouseEnter={e => e.currentTarget.style.color = '#e24b4a'}
                onMouseLeave={e => e.currentTarget.style.color = '#bbb'}>
                <LogOut size={15} />
              </button>
            </div>
          </div>
        )}
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
