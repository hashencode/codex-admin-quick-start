import { Card, Col, Row, Statistic, Typography } from 'antd'

export const WelcomePage = () => {
  return (
    <div className="space-y-4">
      <Card>
        <Typography.Title level={3} className="!mb-2">
          Welcome
        </Typography.Title>
        <Typography.Paragraph type="secondary" className="!mb-0">
          Pro-style admin shell built with Ant Design v6 and TailwindCSS, without Ant Design Pro.
        </Typography.Paragraph>
      </Card>

      <Row gutter={16}>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Avg setup before" value={2.5} suffix="days" />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Target setup now" value={4} suffix="hours" />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Template reuse goal" value={2} suffix="projects" />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
