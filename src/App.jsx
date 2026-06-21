import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import AnalyzePage from './pages/AnalyzePage'
import SchedulePage from './pages/SchedulePage'
import InsightsPage from './pages/InsightsPage'
import TasksPage from './pages/TasksPage'
import RecommendPage from './pages/RecommendPage'
import ReportPage from './pages/ReportPage'

function ProtectedRoutes() {
  const { user, loading } = useAuth()

  if (loading) return null
  if (!user) return <Navigate to="/login" replace />

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/recommend" replace />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="recommend" element={<RecommendPage />} />
        <Route path="report" element={<ReportPage />} />
        <Route path="analyze" element={<AnalyzePage />} />
        <Route path="schedule" element={<SchedulePage />} />
        <Route path="insights" element={<InsightsPage />} />
      </Route>
    </Routes>
  )
}

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) return null

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/*" element={<ProtectedRoutes />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
