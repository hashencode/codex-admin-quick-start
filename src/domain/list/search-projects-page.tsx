import { ClockCircleOutlined, StarOutlined, TeamOutlined } from '@ant-design/icons'
import { Avatar, Button, Card, Input, List, Space, Tag, Typography } from 'antd'

type ProjectCard = {
  id: string
  title: string
  description: string
  tags: string[]
  owner: string
  updatedAt: string
}

const projects: ProjectCard[] = [
  {
    id: '1',
    title: 'Admin Quick Start',
    description: 'Reusable admin shell with route contracts and permission sandbox.',
    tags: ['template', 'antd6', 'tailwind'],
    owner: 'FE Team',
    updatedAt: '2 hours ago',
  },
  {
    id: '2',
    title: 'CRM Ops Console',
    description: 'Search list and advanced form templates for customer operations.',
    tags: ['crm', 'ops'],
    owner: 'Ops Squad',
    updatedAt: '1 day ago',
  },
]

export const SearchProjectsPage = () => {
  return (
    <div className="space-y-4">
      <Card title="Search Projects">
        <Space className="w-full" direction="vertical" size="middle">
          <Input.Search placeholder="Search by title or owner" allowClear enterButton="Search" />

          <List
            grid={{ gutter: 16, xs: 1, md: 2 }}
            dataSource={projects}
            renderItem={(project) => (
              <List.Item>
                <Card
                  title={project.title}
                  extra={
                    <Button type="link" icon={<StarOutlined />}>
                      Follow
                    </Button>
                  }
                >
                  <Typography.Paragraph type="secondary">{project.description}</Typography.Paragraph>
                  <div className="mb-3 flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </div>
                  <Space size="middle" className="text-xs text-gray-500">
                    <span>
                      <TeamOutlined /> {project.owner}
                    </span>
                    <span>
                      <ClockCircleOutlined /> {project.updatedAt}
                    </span>
                  </Space>
                  <Avatar className="mt-3" size="small">
                    {project.owner.slice(0, 1)}
                  </Avatar>
                </Card>
              </List.Item>
            )}
          />
        </Space>
      </Card>
    </div>
  )
}
