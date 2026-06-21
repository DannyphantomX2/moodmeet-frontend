import { useState } from 'react'
import { Heart, Loader, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { loginRequest, registerRequest } from '../utils/easaApi'

export default function LoginPage() {
  const { login } = useAuth()
  const [mode, setMode] = useState('login') // login | register
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      if (mode === 'login') {
        const res = await loginRequest({ institutional_email: email, password })
        login(res.data)
      } else {
        if (!fullName.trim()) { setError('Full name is required'); setLoading(false); return }
        const res = await registerRequest({
          full_name: fullName.trim(),
          institutional_email: email,
          password,
          role,
        })
        login(res.data)
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#f8f8f7', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', marginBottom: 28 }}>
          <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #eeedfe, #d8d5fd)',
            borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 800, color: '#534ab7' }}>MM</span>
          </div>
          <span style={{ fontSize: 19, fontWeight: 700, color: '#1a1a18' }}>MoodMeet</span>
        </div>

        <div style={{ background: '#fff', border: '1px solid #ebebea', borderRadius: 16,
          padding: 28, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <h1 style={{ fontSize: 17, fontWeight: 600, marginBottom: 4, textAlign: 'center' }}>
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p style={{ fontSize: 13, color: '#999', textAlign: 'center', marginBottom: 22 }}>
            {mode === 'login'
              ? 'Sign in to your emotion-aware scheduler'
              : 'Set up your emotion-aware scheduling assistant'}
          </p>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <Field label="Full name">
                <input value={fullName} onChange={e => setFullName(e.target.value)}
                  placeholder="e.g. Chimdiebube Bobby" style={inputStyle} />
              </Field>
            )}

            <Field label="Institutional email">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@school.edu.ng" style={inputStyle} required />
            </Field>

            <Field label="Password">
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" style={inputStyle} required minLength={6} />
            </Field>

            {mode === 'register' && (
              <Field label="Role">
                <select value={role} onChange={e => setRole(e.target.value)} style={inputStyle}>
                  <option value="student">Student</option>
                  <option value="professional">Professional</option>
                </select>
              </Field>
            )}

            {error && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 14,
                padding: 10, background: '#fff8f8', border: '1px solid #fcd5d5', borderRadius: 8 }}>
                <AlertCircle size={14} color="#e24b4a" style={{ flexShrink: 0, marginTop: 1 }} />
                <p style={{ fontSize: 12, color: '#a32d2d' }}>{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading}
              style={{ width: '100%', padding: '11px', background: '#534ab7', color: '#fff',
                border: 'none', borderRadius: 9, fontSize: 14, fontWeight: 500, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                fontFamily: 'inherit', opacity: loading ? 0.7 : 1 }}>
              {loading && <Loader size={14} className="spin" style={{ animation: 'spin 1s linear infinite' }} />}
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p style={{ fontSize: 13, color: '#999', textAlign: 'center', marginTop: 18 }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setError('') }}
              style={{ background: 'none', border: 'none', color: '#534ab7', fontWeight: 500,
                cursor: 'pointer', fontSize: 13, padding: 0, fontFamily: 'inherit' }}>
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ fontSize: 12, fontWeight: 500, color: '#666', display: 'block', marginBottom: 5 }}>
        {label}
      </label>
      {children}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '10px 12px', border: '1px solid #e0e0de',
  borderRadius: 8, fontSize: 13, fontFamily: 'inherit', color: '#1a1a18',
  background: '#fff', outline: 'none', boxSizing: 'border-box',
}
