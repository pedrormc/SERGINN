import { ReactNode, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/auth.store'
import type { UserRole } from '@/types'
import { bootstrapSession } from '@/services/auth.service'

interface ProtectedRouteProps {
  children: ReactNode
  roles?: UserRole[]
}

export function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuthStore()
  const location = useLocation()
  const [booting, setBooting] = useState(!isAuthenticated)

  useEffect(() => {
    if (isAuthenticated) return
    let alive = true
    bootstrapSession().finally(() => alive && setBooting(false))
    return () => {
      alive = false
    }
  }, [isAuthenticated])

  if (booting) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-text-muted text-[13px]">Carregando…</div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'CLIENT' ? '/portal' : '/dashboard'} replace />
  }

  return <>{children}</>
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuthStore()
  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'CLIENT' ? '/portal' : '/dashboard'} replace />
  }
  return <>{children}</>
}
