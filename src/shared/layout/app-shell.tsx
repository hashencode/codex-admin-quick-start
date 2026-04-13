import { LaptopOutlined } from '@ant-design/icons'
import { Breadcrumb, Layout, Menu, Segmented, Tag, Typography } from 'antd'
import { useMemo } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { routeContracts } from '../../contracts/route-contract'
import { useAuth } from '../../infrastructure/auth/use-auth'
import { hasPermission } from '../../infrastructure/auth/permissions'
import { roleLabels, type Role } from '../types/roles'

const { Header, Content, Sider } = Layout

export const AppShell = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { role, setRole } = useAuth()

  const menuRoutes = useMemo(() => {
    return routeContracts.filter(
      (contract) => contract.inMenu && contract.path !== '*' && hasPermission(role, contract.permission)
    )
  }, [role])

  const selectedKey =
    menuRoutes.find((route) => route.path === location.pathname)?.key ??
    (location.pathname === '/exception/403' ? 'exception-403' : 'welcome')

  const breadcrumbItems =
    routeContracts.find((route) => route.path === location.pathname)?.breadcrumb ?? ['Exception', '404']

  return (
    <Layout className="min-h-screen">
      <Sider breakpoint="lg" collapsedWidth={72} className="!bg-slate-950">
        <div className="m-4 flex items-center gap-2 rounded-md bg-slate-900 p-3 text-white">
          <LaptopOutlined />
          <span className="font-semibold">Admin Quick Start</span>
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuRoutes.map((route) => ({
            key: route.key,
            icon: route.icon,
            label: route.title,
            onClick: () => navigate(route.path),
          }))}
        />
      </Sider>

      <Layout>
        <Header className="flex items-center justify-between gap-3 bg-white px-6">
          <Breadcrumb items={breadcrumbItems.map((item) => ({ title: item }))} />
          <div className="flex items-center gap-2">
            <Tag color="gold" className="mr-2">Sandbox Mode</Tag>
            <Segmented<Role>
              value={role}
              onChange={(value) => setRole(value)}
              options={[
                { label: roleLabels.admin, value: 'admin' },
                { label: roleLabels.editor, value: 'editor' },
                { label: roleLabels.viewer, value: 'viewer' },
              ]}
            />
          </div>
        </Header>

        <Content className="m-4">
          <div className="mb-3 rounded-lg border border-sky-100 bg-sky-50 px-3 py-2">
            <Typography.Text type="secondary">
              Permission sandbox is UI-only. Backend authorization still must be enforced by API.
            </Typography.Text>
          </div>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
