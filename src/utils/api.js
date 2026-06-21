import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  timeout: 60000,
})

export const uploadSession = (file, onProgress) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/sessions/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
  })
}

export const listSessions = () => api.get('/sessions/')
export const getSession = id => api.get(`/sessions/${id}`)
export const deleteSession = id => api.delete(`/sessions/${id}`)
export const listParticipants = () => api.get('/participants/')
export const createParticipant = data => api.post('/participants/', data)
export const deleteParticipant = id => api.delete(`/participants/${id}`)
export const recommendSlots = (date, participantIds) =>
  api.post('/schedule/recommend', { date, participant_ids: participantIds })
export const getInsights = () => api.get('/schedule/insights')
