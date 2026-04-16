import { Card, Typography } from 'antd'

export const WelcomePage = () => {
  return (
    <Card>
        <Typography.Title className="mb-3.5 !text-2xl">
          欢迎使用 Admin Quick Start
        </Typography.Title>
        <Typography.Paragraph>
          对齐 Ant Design Pro 的信息架构与布局体验，但不依赖 ProComponents。用于快速创建统一的后台页面结构、权限布局与业务模板。
        </Typography.Paragraph>
    </Card>
  )
}
