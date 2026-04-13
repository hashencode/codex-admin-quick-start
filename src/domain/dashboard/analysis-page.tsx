import { ReloadOutlined, RiseOutlined } from '@ant-design/icons'
import { Button, Card, Col, List, Progress, Row, Space, Statistic, Tag, Typography } from 'antd'
import ReactECharts from 'echarts-for-react'
import { refreshMetrics } from '../../store/dashboard-slice'
import { useAppDispatch, useAppSelector } from '../../store/hooks'

const activeProjects = [
  { name: 'Admin Quick Start', status: 'Healthy', progress: 86 },
  { name: 'CRM Console', status: 'Attention', progress: 62 },
  { name: 'Warehouse Panel', status: 'Healthy', progress: 78 },
]

export const AnalysisPage = () => {
  const dispatch = useAppDispatch()
  const metrics = useAppSelector((state) => state.dashboard)

  const trendOption = {
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: metrics.weeklyVisits.map((item) => item.date),
    },
    yAxis: { type: 'value' },
    series: [
      {
        data: metrics.weeklyVisits.map((item) => item.value),
        type: 'line',
        smooth: true,
        areaStyle: {},
      },
    ],
  }

  const qualityOption = {
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        data: [
          { value: metrics.contractCoverage, name: 'Contract Coverage' },
          { value: metrics.adoptionRate, name: 'Template Adoption' },
          { value: metrics.healthScore, name: 'Health Score' },
        ],
      },
    ],
  }

  return (
    <div className="space-y-4">
      <Card>
        <Space className="w-full justify-between">
          <Typography.Title level={4} className="!mb-0">
            Analysis Dashboard
          </Typography.Title>
          <Button icon={<ReloadOutlined />} onClick={() => dispatch(refreshMetrics())}>
            Refresh metrics
          </Button>
        </Space>
      </Card>

      <Row gutter={16}>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Daily Active Users" value={metrics.dailyActiveUsers} prefix={<RiseOutlined />} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Conversion Rate" value={metrics.conversionRate} suffix="%" precision={1} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Mean Response" value={metrics.meanResponseMs} suffix="ms" />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} lg={14}>
          <Card title="Weekly Traffic Trend">
            <ReactECharts option={trendOption} style={{ height: 280 }} />
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card title="Quality Distribution">
            <ReactECharts option={qualityOption} style={{ height: 280 }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} lg={14}>
          <Card title="Operational Progress">
            <div className="space-y-4">
              <div>
                <Typography.Text>Route contract coverage</Typography.Text>
                <Progress percent={metrics.contractCoverage} />
              </div>
              <div>
                <Typography.Text>Template adoption</Typography.Text>
                <Progress percent={metrics.adoptionRate} status="active" />
              </div>
              <div>
                <Typography.Text>Regression safety checks</Typography.Text>
                <Progress percent={metrics.healthScore} />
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
