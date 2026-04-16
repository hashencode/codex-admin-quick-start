import { Button, Card, DatePicker, Form, Input, InputNumber, Radio, Select, Tooltip, message } from 'antd'
import type { RadioChangeEvent } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { useMemo, useState } from 'react'

const { RangePicker } = DatePicker

type BasicFormValues = {
  title: string
  dateRange: [Dayjs, Dayjs]
  goal: string
  standard: string
  client?: string
  invites?: string
  weight?: number
  publicType: '1' | '2' | '3'
  publicUsers?: string[]
}

export const BasicFormPage = () => {
  const [form] = Form.useForm<BasicFormValues>()
  const [publicType, setPublicType] = useState<'1' | '2' | '3'>('1')

  const initialValues = useMemo<Partial<BasicFormValues>>(
    () => ({
      publicType: '1',
      dateRange: [dayjs().startOf('month'), dayjs().endOf('month')],
    }),
    []
  )

  return (
    <div className="space-y-4">
      <Card variant="borderless" title="基础表单">
        <div className="mb-6 text-sm text-[#667085]">表单页用于向用户收集或验证信息，基础表单常见于数据项较少的场景。</div>

        <Form<BasicFormValues>
          form={form}
          layout="vertical"
          requiredMark={false}
          initialValues={initialValues}
          className="mx-auto mt-2 max-w-[620px]"
          onFinish={async (values) => {
            await new Promise((resolve) => setTimeout(resolve, 500))
            message.success(`提交成功：${values.title}`)
          }}
        >
          <Form.Item label="标题" name="title" rules={[{ required: true, message: '请输入标题' }]}>
            <Input placeholder="给目标起个名字" />
          </Form.Item>

          <Form.Item label="起止日期" name="dateRange" rules={[{ required: true, message: '请选择起止日期' }]}>
            <RangePicker className="w-full md:!w-[320px]" />
          </Form.Item>

          <Form.Item label="目标描述" name="goal" rules={[{ required: true, message: '请输入目标描述' }]}>
            <Input.TextArea rows={4} placeholder="请输入你的阶段性工作目标" />
          </Form.Item>

          <Form.Item label="衡量标准" name="standard" rules={[{ required: true, message: '请输入衡量标准' }]}>
            <Input.TextArea rows={4} placeholder="请输入衡量标准" />
          </Form.Item>

          <Form.Item
            label={
              <span>
                客户 <em className="ml-1 text-xs not-italic text-[#98a2b3]">（选填）</em>
              </span>
            }
            tooltip="目标的服务对象"
            name="client"
          >
            <Input placeholder="请描述你服务的客户，内部客户直接 @姓名/工号" className="md:!w-[320px]" />
          </Form.Item>

          <Form.Item
            label={
              <span>
                邀评人 <em className="ml-1 text-xs not-italic text-[#98a2b3]">（选填）</em>
              </span>
            }
            name="invites"
          >
            <Input placeholder="请直接 @姓名/工号，最多可邀请 5 人" className="md:!w-[320px]" />
          </Form.Item>

          <Form.Item
            label={
              <span>
                权重 <em className="ml-1 text-xs not-italic text-[#98a2b3]">（选填）</em>
              </span>
            }
            name="weight"
          >
            <InputNumber
              min={0 as number}
              max={100 as number}
              className="!w-[120px]"
              formatter={(value) => `${value ?? 0}%`}
              parser={(value) => Number(String(value ?? '0').replace('%', ''))}
            />
          </Form.Item>

          <Form.Item
            label="目标公开"
            name="publicType"
            extra="客户、邀评人默认被分享"
            rules={[{ required: true, message: '请选择目标公开范围' }]}
          >
            <Radio.Group
              options={[
                { value: '1', label: '公开' },
                { value: '2', label: '部分公开' },
                { value: '3', label: '不公开' },
              ]}
              onChange={(event: RadioChangeEvent) => setPublicType(event.target.value)}
            />
          </Form.Item>

          {publicType === '2' && (
            <Form.Item
              label={
                <span>
                  公开给
                  <Tooltip title="仅当选择“部分公开”时可设置">
                    <span className="ml-2 text-[#1677ff]">说明</span>
                  </Tooltip>
                </span>
              }
              name="publicUsers"
              rules={[{ required: true, message: '请选择公开对象' }]}
            >
              <Select
                mode="multiple"
                className="md:!w-[320px]"
                placeholder="请选择同事"
                options={[
                  { value: '同事甲', label: '同事甲' },
                  { value: '同事乙', label: '同事乙' },
                  { value: '同事丙', label: '同事丙' },
                ]}
              />
            </Form.Item>
          )}

          <Form.Item className="!mb-0">
            <div className="flex gap-2">
              <Button type="primary" htmlType="submit">
                提交
              </Button>
              <Button
                htmlType="button"
                onClick={() => {
                  form.resetFields()
                  setPublicType('1')
                }}
              >
                重置
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
