import { ConfigProvider } from 'antd'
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
        token: {
          colorPrimary: '#0ea5e9',
          borderRadius: 10,
        },
      }}
    >
      <RouterProvider router={issues.length > 0 ? invalidRouter : validRouter} />
    </ConfigProvider>
  )
}
