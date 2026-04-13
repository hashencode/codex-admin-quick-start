import { ArrowUpOutlined } from '@ant-design/icons'
import { Card, Col, List, Progress, Row, Statistic, Tag, Typography } from 'antd'

const activeProjects = [
  { name: 'Admin Quick Start', status: 'Healthy', progress: 86 },
  { name: 'CRM Console', status: 'Attention', progress: 62 },
  { name: 'Warehouse Panel', status: 'Healthy', progress: 78 },
]

export const AnalysisPage = () => {
  return (
    <div className="space-y-4">
      <Row gutter={16}>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Daily Active Users" value={1248} suffix={<ArrowUpOutlined />} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Conversion Rate" value={13.4} suffix="%" />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Mean Response" value={214} suffix="ms" />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} lg={14}>
          <Card title="Operational Progress">
            <div className="space-y-4">
              <div>
                <Typography.Text>Route contract coverage</Typography.Text>
                <Progress percent={91} />
              </div>
              <div>
                <Typography.Text>Template adoption</Typography.Text>
                <Progress percent={67} status="active" />
              </div>
              <div>
                <Typography.Text>Regression safety checks</Typography.Text>
                <Progress percent={83} />
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card title="Project Health">
            <List
              dataSource={activeProjects}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta title={item.name} description={`Progress ${item.progress}%`} />
                  <Tag color={item.status === 'Healthy' ? 'green' : 'orange'}>{item.status}</Tag>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
