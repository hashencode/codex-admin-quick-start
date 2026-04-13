/* eslint-disable react-refresh/only-export-components */
import { createContext, useMemo, useState, type PropsWithChildren } from 'react'
import type { Role } from '../../shared/types/roles'

type AuthContextValue = {
  role: Role
  setRole: (role: Role) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [role, setRole] = useState<Role>('admin')
  const value = useMemo(() => ({ role, setRole }), [role])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
