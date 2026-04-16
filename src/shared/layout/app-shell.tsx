import {
  LaptopOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { Avatar, Breadcrumb, Dropdown, Layout, Menu, message } from 'antd'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { routeContracts } from '../../contracts/route-contract'
import { useAuth } from '../../infrastructure/auth/use-auth'
import { hasPermission } from '../../infrastructure/auth/permissions'

const { Header, Content, Sider } = Layout

export const AppShell = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { role, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  const menuRoutes = useMemo(() => {
    return routeContracts.filter(
      (contract) => contract.inMenu && contract.path !== '*' && hasPermission(role, contract.permission)
    )
  }, [role])

  const groupedMenuItems = useMemo(() => {
    const groups = new Map<
      string,
      {
        icon: ReactNode
        children: { key: string; label: string; onClick: () => void }[]
      }
    >()
    for (const route of menuRoutes) {
      const group = route.breadcrumb[0] ?? 'General'
      const current = groups.get(group) ?? { icon: route.icon, children: [] }
      current.children.push({
        key: route.key,
        label: route.title,
        onClick: () => navigate(route.path),
      })
      groups.set(group, current)
    }

    return Array.from(groups.entries()).map(([group, config]) => ({
      key: `group-${group}`,
      icon: config.icon,
      label: group,
      children: config.children,
    }))
  }, [menuRoutes, navigate])

  const selectedRoute = useMemo(() => {
    const exactMatch = menuRoutes.find((route) => route.path === location.pathname)
    if (exactMatch) return exactMatch

    const prefixMatches = menuRoutes
      .filter((route) => route.path !== '/' && location.pathname.startsWith(`${route.path}/`))
      .sort((a, b) => b.path.length - a.path.length)
    return prefixMatches[0]
  }, [menuRoutes, location.pathname])

  const selectedKey = selectedRoute?.key ?? (location.pathname === '/exception/403' ? 'exception-403' : 'welcome')
  const activeGroupKey = selectedRoute ? `group-${selectedRoute.breadcrumb[0] ?? 'General'}` : undefined
  const [openKeys, setOpenKeys] = useState<string[]>(activeGroupKey ? [activeGroupKey] : [])

  useEffect(() => {
    if (collapsed) {
      setOpenKeys([])
      return
    }
    if (activeGroupKey) {
      setOpenKeys([activeGroupKey])
    }
  }, [activeGroupKey, collapsed])

  const breadcrumbItems =
    routeContracts.find((route) => route.path === location.pathname)?.breadcrumb ?? ['Exception', '404']
  const pathLevel = location.pathname.split('/').filter(Boolean).length
  const shouldShowBreadcrumb = pathLevel >= 3

  const handleLogout = () => {
    logout()
    void message.success('已退出登录')
    navigate('/')
  }

  return (
    <Layout className="h-screen overflow-hidden bg-[#f5f7fa]">
      <Header className="flex h-14 items-center justify-between gap-3 border-b border-[#f0f0f0] bg-white px-5 pl-4 shadow-none">
        <div className="flex min-w-0 items-center">
          <div className="flex cursor-pointer items-center gap-2.5 pr-4 text-[#1f1f1f]" onClick={() => navigate('/')}>
            <LaptopOutlined />
            <span className="text-base tracking-[0.2px]">Admin Quick Start</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Dropdown
            menu={{
              items: [{ key: 'logout', icon: <LogoutOutlined />, label: '退出登录' }],
              onClick: ({ key }) => key === 'logout' && handleLogout(),
            }}
            placement="bottomRight"
          >
            <Avatar className="cursor-pointer" size={36} icon={<UserOutlined />} />
          </Dropdown>
        </div>
      </Header>

      <Layout className="min-h-0 flex-1 overflow-hidden !bg-[#f5f5f5]">
        <Sider
          width={224}
          collapsible
          collapsed={collapsed}
          trigger={null}
          className="flex h-full flex-col overflow-hidden border-r border-[#f0f0f0] !bg-white [&_.ant-layout-sider-children]:flex [&_.ant-layout-sider-children]:h-full [&_.ant-layout-sider-children]:min-h-0 [&_.ant-layout-sider-children]:flex-col"
          breakpoint="lg"
          onBreakpoint={(broken) => setCollapsed(broken)}
        >
          <Menu
            className="min-h-0 flex-1 overflow-auto !border-e-0 !bg-white pt-2.5 [&_.ant-menu-item-group-title]:!hidden [&_.ant-menu-item-selected]:!bg-black/5 [&_.ant-menu-item-selected]:!text-[#1f1f1f] [&_.ant-menu-item-selected::after]:!hidden [&_.ant-menu-submenu-selected>.ant-menu-submenu-title]:!text-[#1f1f1f]"
            theme="light"
            mode="inline"
            selectedKeys={[selectedKey]}
            openKeys={collapsed ? [] : openKeys}
            onOpenChange={(keys) => setOpenKeys(keys as string[])}
            items={groupedMenuItems}
          />
          <div
            className="sticky bottom-0 z-[2] flex h-11 cursor-pointer items-center justify-center border-t border-[#f0f0f0] bg-white text-black/65 hover:bg-[#fafafa]"
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </div>
        </Sider>

        <Content className="min-h-0 overflow-y-auto p-6">
          {shouldShowBreadcrumb && (
            <div className="mb-3 bg-transparent p-0 [&_.ant-breadcrumb]:text-[13px]">
              <Breadcrumb items={breadcrumbItems.map((item) => ({ title: item }))} />
            </div>
          )}

          <div className="flex flex-col gap-4 [&_.ant-card_.ant-card-body]:p-6 [&_.ant-card_.ant-card-head]:min-h-[50px] [&_.ant-card_.ant-card-head]:border-b [&_.ant-card_.ant-card-head]:border-[#f0f2f5] [&_.ant-card_.ant-card-head]:px-6 [&_.ant-card]:rounded-lg [&_.ant-card]:border [&_.ant-card]:border-[#f0f2f5] [&_.ant-card]:shadow-none [&_.ant-result]:mx-auto [&_.ant-result]:max-w-[920px] [&_.ant-result]:px-0 [&_.ant-result]:pt-8 [&_.ant-result]:pb-3 [&_.ant-statistic-content]:text-[28px] [&_.ant-statistic-title]:text-[#667085] [&_.ant-table-wrapper_.ant-table-thead>tr>th]:bg-[#fafafa] [&_.ant-table-wrapper_.ant-table]:rounded-lg">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}
