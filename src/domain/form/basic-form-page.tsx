import { Button, Card, Form, Input, message, Space, Typography } from 'antd'
import { useState } from 'react'

type FormValues = {
  projectName: string
  routePrefix: string
  permissionKey: string
}

export const BasicFormPage = () => {
  const [form] = Form.useForm<FormValues>()
  const [submitting, setSubmitting] = useState(false)
  const [messageApi, contextHolder] = message.useMessage()

  const handleSubmit = async (values: FormValues) => {
    if (submitting) return

    setSubmitting(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 800))
      messageApi.success(`Submitted for ${values.projectName}`)
      form.resetFields()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card title="Basic Form">
      {contextHolder}
      <Typography.Paragraph type="secondary">
        Duplicate submit is guarded by UI lock. This sandbox is for template validation only.
      </Typography.Paragraph>

      <Form<FormValues> form={form} layout="vertical" onFinish={handleSubmit} requiredMark="optional">
        <Form.Item
          label="Project Name"
          name="projectName"
          rules={[{ required: true, message: 'Project name is required' }, { max: 64 }]}
        >
          <Input placeholder="Enter project name" />
        </Form.Item>

        <Form.Item
          label="Route Prefix"
          name="routePrefix"
          rules={[{ required: true, message: 'Route prefix is required' }, { pattern: /^\// }]}
        >
          <Input placeholder="/admin/project-x" />
        </Form.Item>

        <Form.Item
          label="Permission Key"
          name="permissionKey"
          rules={[{ required: true, message: 'Permission key is required' }, { max: 64 }]}
        >
          <Input placeholder="project.manage" />
        </Form.Item>

        <Space>
          <Button type="primary" htmlType="submit" loading={submitting} disabled={submitting}>
            Submit
          </Button>
          <Button htmlType="button" onClick={() => form.resetFields()} disabled={submitting}>
            Reset
          </Button>
        </Space>
      </Form>
    </Card>
  )
}
