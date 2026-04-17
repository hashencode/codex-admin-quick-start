import { Navigate, createBrowserRouter } from 'react-router-dom'
import { PermissionGuard } from '../shared/components/permission-guard'
import { RouteErrorBoundary } from '../shared/components/route-error-boundary'
import { AppShell } from '../shared/layout/app-shell'
import { lazyPage } from '../shared/components/lazy-page.tsx'
import { templateRoutes, type TemplateRoute } from './routes.config'

type RouteIssue = {
  code: 'ROUTE_DUPLICATE_KEY' | 'ROUTE_DUPLICATE_PATH' | 'ROUTE_INVALID'
  message: string
}

const validateTemplateRoutes = (routes: TemplateRoute[]): RouteIssue[] => {
  const issues: RouteIssue[] = []
  const keySet = new Set<string>()
  const pathSet = new Set<string>()

  for (const route of routes) {
    if (!route.key || !route.path || !route.title || !route.permission) {
      issues.push({
        code: 'ROUTE_INVALID',
        message: `Route ${route.key || 'unknown'} has missing required fields`,
      })
      continue
    }

    if (keySet.has(route.key)) {
      issues.push({
        code: 'ROUTE_DUPLICATE_KEY',
        message: `Duplicate route key: ${route.key}`,
      })
    }

    if (pathSet.has(route.path)) {
      issues.push({
        code: 'ROUTE_DUPLICATE_PATH',
        message: `Duplicate route path: ${route.path}`,
      })
    }

    keySet.add(route.key)
    pathSet.add(route.path)
  }

  return issues
}

const toDevChildPath = (path: string) => {
  if (path === '/dev') {
    return undefined
  }

  return path.startsWith('/dev/') ? path.slice('/dev/'.length) : path
}

const toRootChildPath = (path: string) => {
  if (!path.startsWith('/')) {
    return path
  }

  return path.slice(1)
}

const routeIssues = validateTemplateRoutes(templateRoutes)

const invalidRouter = createBrowserRouter([
  {
    path: '*',
    element: (
      <RouteErrorBoundary
        errorCode={routeIssues[0]?.code ?? 'ROUTE_INVALID'}
        detail={routeIssues.map((issue) => issue.message).join('; ')}
      />
    ),
  },
])

const validRouter = createBrowserRouter([
  {
    path: '/',
    element: <AppShell routes={templateRoutes} />,
    children: [
      {
        index: true,
        element: lazyPage(() => import('../pages/home/welcome-page').then((m) => ({ default: m.WelcomePage }))),
      },
      ...templateRoutes
        .filter((route) => route.path !== '*' && !route.path.startsWith('/dev'))
        .map((route) => ({
          path: toRootChildPath(route.path),
          element: <PermissionGuard permission={route.permission}>{route.component()}</PermissionGuard>,
        })),
    ],
  },
  {
    path: '/dev',
    element: <AppShell routes={templateRoutes} />,
    children: [
      ...templateRoutes
        .filter((route) => route.path !== '*' && route.path.startsWith('/dev'))
        .map((route) => ({
          path: toDevChildPath(route.path),
          index: route.path === '/dev',
          element: <PermissionGuard permission={route.permission}>{route.component()}</PermissionGuard>,
        })),
      {
        path: '*',
        element: templateRoutes.find((route) => route.path === '*')?.component(),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

export const router = routeIssues.length > 0 ? invalidRouter : validRouter
