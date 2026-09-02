import React from 'react'
import type { PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../infrastructure/auth/use-auth'
import { resolveInternalReturnPath } from '../shared/utils/internal-return-path'
void React

export const RequireAuth = ({ children }: PropsWithChildren) => {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    const from = resolveInternalReturnPath(`${location.pathname}${location.search}${location.hash}`)
    return <Navigate to="/login" replace state={{ from }} />
  }

  return children
}

export const RedirectIfAuthenticated = ({ children }: PropsWithChildren) => {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return children
}
