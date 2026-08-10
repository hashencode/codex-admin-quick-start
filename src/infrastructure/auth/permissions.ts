import type { Role } from '../../shared/types/roles'

/**
 * Template permission sandbox used to demonstrate route, menu, and form gating.
 * Business projects must replace these keys and role mappings with values from
 * their authoritative permission contract. These client-side checks improve
 * the UI only; protected APIs must enforce authorization on the server.
 */
export type PermissionKey =
  | 'dashboard.read'
  | 'list.read'
  | 'form.read'
  | 'form.write'
  | 'profile.read'
  | 'result.read'
  | 'exception.read'

const rolePermissions: Record<Role, PermissionKey[]> = {
  admin: [
    'dashboard.read',
    'list.read',
    'form.read',
    'form.write',
    'profile.read',
    'result.read',
    'exception.read',
  ],
  editor: [
    'dashboard.read',
    'list.read',
    'form.read',
    'form.write',
    'profile.read',
    'result.read',
    'exception.read',
  ],
  viewer: ['dashboard.read', 'list.read', 'form.read', 'profile.read', 'result.read', 'exception.read'],
}

export const hasPermission = (role: Role, permission: PermissionKey): boolean => {
  return rolePermissions[role].includes(permission)
}
