import React, { createContext, useCallback, useMemo, useState, type PropsWithChildren } from 'react'
import type { Role } from '../../shared/types/roles'

type AuthContextValue = {
  role: Role
  displayName: string
  setRole: (role: Role) => void
  setDisplayName: (displayName: string) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
void React

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [role, setRole] = useState<Role>('admin')
  const [displayName, setDisplayName] = useState('付小小')
  const logout = useCallback(() => setRole('viewer'), [])
  const value = useMemo(
    () => ({ role, displayName, setRole, setDisplayName, logout }),
    [displayName, role, logout]
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
