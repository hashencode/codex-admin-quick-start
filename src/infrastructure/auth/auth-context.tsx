import { createContext, useCallback, useMemo, useState, type PropsWithChildren } from 'react'
import type { Role } from '../../shared/types/roles'

type AuthContextValue = {
  role: Role
  setRole: (role: Role) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [role, setRole] = useState<Role>('admin')
  const logout = useCallback(() => setRole('viewer'), [])
  const value = useMemo(() => ({ role, setRole, logout }), [role, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
