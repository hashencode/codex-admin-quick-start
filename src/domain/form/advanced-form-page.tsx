import { Button, Card, Col, DatePicker, Form, Input, Row, Select, Space, Switch, Typography } from 'antd'

export const AdvancedFormPage = () => {
  return (
    <div className="space-y-4">
      <Card title="Advanced Form">
        <Form layout="vertical" requiredMark="optional">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Template Name" required>
                <Input placeholder="Cross-team Admin Template" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Business Domain" required>
                <Select
                  options={[
                    { label: 'Operations', value: 'ops' },
                    { label: 'CRM', value: 'crm' },
                    { label: 'Supply Chain', value: 'supply' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item label="Release Date">
                <DatePicker className="w-full" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item label="Owner">
                <Input placeholder="@frontend-lead" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item label="Enable Quality Gates" valuePropName="checked">
                <Switch defaultChecked />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Delivery Notes">
            <Input.TextArea rows={4} placeholder="Describe rollout notes and fallback plan" />
          </Form.Item>

          <Space>
            <Button type="primary">Submit</Button>
            <Button>Save Draft</Button>
          </Space>
        </Form>
      </Card>

      <Card title="Review Checklist">
        <Typography.Paragraph className="!mb-1">- Route contract validation passed</Typography.Paragraph>
        <Typography.Paragraph className="!mb-1">- Permission sandbox reviewed by QA</Typography.Paragraph>
        <Typography.Paragraph className="!mb-0">- Rollback instruction documented</Typography.Paragraph>
      </Card>
    </div>
  )
}
