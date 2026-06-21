import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_EASA_API_URL || 'http://localhost:8001/api',
  timeout: 60000,
})

// ── Auth ───────────────────────────────────────────────────────────────────

export const registerRequest = (data) => api.post('/auth/register', data)
export const loginRequest = (data) => api.post('/auth/login', data)

// Reads the logged-in user's ID from localStorage (set by AuthContext on login)
const getUserId = () => {
  try {
    const stored = localStorage.getItem('easa_user')
    if (stored) return JSON.parse(stored).UserID
  } catch {
    // ignore
  }
  return null
}

// ── Tasks ──────────────────────────────────────────────────────────────────

export const listTasks = (userId = getUserId()) =>
  api.get('/tasks/', { params: { user_id: userId } })

export const createTask = (data) =>
  api.post('/tasks/', { user_id: getUserId(), ...data })

export const updateTask = (taskId, data) =>
  api.patch(`/tasks/${taskId}`, data)

export const deleteTask = (taskId) =>
  api.delete(`/tasks/${taskId}`)

// ── ATCM analysis + scheduling ────────────────────────────────────────────

export const analyzeAndRecommend = (file, manualEmotion, onProgress) => {
  const params = { user_id: getUserId() }
  if (manualEmotion) params.manual_emotion = manualEmotion

  if (file) {
    const form = new FormData()
    form.append('file', file)
    return api.post('/schedule/analyze', form, {
      params,
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: e => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
    })
  }
  return api.post('/schedule/analyze', null, { params })
}

export const createScheduleSession = (data) =>
  api.post('/schedule/sessions', { user_id: getUserId(), ...data })

export const endScheduleSession = (sessionId, data) =>
  api.patch(`/schedule/sessions/${sessionId}/end`, data)

export const listScheduleSessions = () =>
  api.get('/schedule/sessions', { params: { user_id: getUserId() } })

export const getReport = () =>
  api.get('/schedule/report', { params: { user_id: getUserId() } })

// ── Live capture analysis (used by webcam/mic capture flow) ────────────────

export const analyzeBlob = (blob, filename, mimeType, onProgress) => {
  const file = new File([blob], filename, { type: mimeType })
  return analyzeAndRecommend(file, null, onProgress)
}
