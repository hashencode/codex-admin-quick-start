import { CalendarOutlined, TeamOutlined } from '@ant-design/icons'
import { Card, Col, Descriptions, Row, Steps, Tag, Typography } from 'antd'

export const BasicProfilePage = () => {
  return (
    <div className="space-y-4">
      <Card title="Basic Profile">
        <Descriptions column={{ xs: 1, md: 2 }} bordered>
          <Descriptions.Item label="Template Name">Admin Quick Start</Descriptions.Item>
          <Descriptions.Item label="Owner">Front-end Team</Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color="green">Active</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Current Version">v0.1.0</Descriptions.Item>
          <Descriptions.Item label="Created At">
            <CalendarOutlined /> 2026-04-13
          </Descriptions.Item>
          <Descriptions.Item label="Collaborators">
            <TeamOutlined /> FE Team, QA Team
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Card title="Milestone Progress">
            <Steps
              direction="vertical"
              current={1}
              items={[
                { title: 'Shell and contracts', description: 'Completed' },
                { title: 'Core templates', description: 'In progress' },
                { title: 'Domain extensions', description: 'Planned' },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Summary">
            <Typography.Paragraph>
              This profile page represents the detail view for a template package and mirrors the Pro
              style information hierarchy.
            </Typography.Paragraph>
          </Card>
        </Col>
      </Row>
    </div>
  )
}
