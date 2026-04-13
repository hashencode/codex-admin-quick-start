import { Button, Card, Form, Input, Steps, message } from 'antd'
import { useState } from 'react'

type StepValues = {
  projectName?: string
  owner?: string
  routePrefix?: string
  permissionKey?: string
  reviewer?: string
}

const stepTitles = ['Basic Info', 'Contract Setup', 'Review']

export const StepFormPage = () => {
  const [form] = Form.useForm<StepValues>()
  const [current, setCurrent] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const next = async () => {
    const fields: string[] =
      current === 0
        ? ['projectName', 'owner']
        : current === 1
          ? ['routePrefix', 'permissionKey']
          : []
    await form.validateFields(fields)
    setCurrent((value) => value + 1)
  }

  const prev = () => setCurrent((value) => value - 1)

  const submit = async () => {
    setSubmitting(true)
    try {
      await form.validateFields()
      await new Promise((resolve) => setTimeout(resolve, 700))
      message.success('Step form submitted successfully')
      form.resetFields()
      setCurrent(0)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card title="Step Form">
      <Steps current={current} items={stepTitles.map((title) => ({ title }))} className="mb-8" />

      <Form layout="vertical" form={form}>
        {current === 0 && (
          <>
            <Form.Item label="Project Name" name="projectName" rules={[{ required: true }]}>
              <Input placeholder="Admin quick start" />
            </Form.Item>
            <Form.Item label="Owner" name="owner" rules={[{ required: true }]}>
              <Input placeholder="Front-end Team" />
            </Form.Item>
          </>
        )}

        {current === 1 && (
          <>
            <Form.Item
              label="Route Prefix"
              name="routePrefix"
              rules={[{ required: true, pattern: /^\//, message: 'Must start with /' }]}
            >
              <Input placeholder="/admin/project-x" />
            </Form.Item>
            <Form.Item label="Permission Key" name="permissionKey" rules={[{ required: true }]}>
              <Input placeholder="project.manage" />
            </Form.Item>
          </>
        )}

        {current === 2 && (
          <Form.Item label="Reviewer" name="reviewer" rules={[{ required: true }]}>
            <Input placeholder="@tech-lead" />
          </Form.Item>
        )}
      </Form>

      <div className="mt-6 flex gap-2">
        {current > 0 && <Button onClick={prev}>Previous</Button>}
        {current < stepTitles.length - 1 && (
          <Button type="primary" onClick={next}>
            Next
          </Button>
        )}
        {current === stepTitles.length - 1 && (
          <Button type="primary" loading={submitting} onClick={submit}>
            Submit
          </Button>
        )}
      </div>
    </Card>
  )
}
