import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function ProtectedRoute({ allowedRoles }) {
  const {
    loading,
    isAuthenticated,
    profile
  } = useAuth()

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="loading-spinner" />
        <p>Memeriksa autentikasi...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (
    allowedRoles &&
    !allowedRoles.includes(profile.role)
  ) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}