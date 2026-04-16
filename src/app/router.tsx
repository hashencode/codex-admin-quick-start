import { ConfigProvider, theme } from 'antd'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { routeContracts } from '../contracts/route-contract'
import { validateRouteContracts } from '../contracts/validate-route-contracts'
import { RouteErrorBoundary } from '../shared/components/route-error-boundary'
import { PermissionGuard } from '../shared/components/permission-guard'
import { AppShell } from '../shared/layout/app-shell'

const issues = validateRouteContracts(routeContracts)

const invalidRouter = createBrowserRouter([
  {
    path: '*',
    element: (
      <RouteErrorBoundary
        errorCode={issues[0]?.code ?? 'ROUTE_CONTRACT_INVALID'}
        detail={issues.map((issue) => issue.message).join('; ')}
      />
    ),
  },
])

const validRouter = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: routeContracts
      .filter((route) => route.path !== '*')
      .map((route) => ({
        path: route.path === '/' ? undefined : route.path,
        index: route.path === '/',
        element: <PermissionGuard permission={route.permission}>{route.component()}</PermissionGuard>,
      })),
  },
  { path: '*', element: routeContracts.find((route) => route.path === '*')?.component() },
])

export const AppRouter = () => {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 8,
          colorBgLayout: '#f5f7fa',
          colorBgContainer: '#ffffff',
          boxShadowTertiary: '0 1px 2px rgba(0, 0, 0, 0.04)',
        },
      }}
    >
      <RouterProvider router={issues.length > 0 ? invalidRouter : validRouter} />
    </ConfigProvider>
  )
}
