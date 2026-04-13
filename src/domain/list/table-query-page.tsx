import { Alert, Button, Card, Form, Input, Select, Space, Table, Tag, Typography } from 'antd'
import { useMemo, useState } from 'react'

type TableStatus = 'success' | 'empty' | 'error' | 'partial'

type RecordItem = {
  key: string
  project: string
  owner: string
  status: 'Active' | 'Draft' | 'Paused'
}

const allRows: RecordItem[] = [
  { key: '1', project: 'Admin Quick Start', owner: 'FE Team', status: 'Active' },
  { key: '2', project: 'CRM Console', owner: 'Ops Squad', status: 'Draft' },
  { key: '3', project: 'Warehouse Panel', owner: 'Biz Platform', status: 'Paused' },
]

export const TableQueryPage = () => {
  const [status, setStatus] = useState<TableStatus>('success')

  const dataSource = useMemo(() => {
    if (status === 'empty') return []
    if (status === 'partial') return allRows.slice(0, 1)
    return allRows
  }, [status])

  return (
    <div className="space-y-4">
      <Card title="Table Query">
        <Space direction="vertical" className="w-full">
          <Form layout="inline">
            <Form.Item label="Project">
              <Input placeholder="Search project" allowClear />
            </Form.Item>
            <Form.Item label="Status">
              <Select
                className="min-w-40"
                value={status}
                onChange={(value) => setStatus(value)}
                options={[
                  { label: 'Success', value: 'success' },
                  { label: 'Empty', value: 'empty' },
                  { label: 'Error', value: 'error' },
                  { label: 'Partial', value: 'partial' },
                ]}
              />
            </Form.Item>
            <Form.Item>
              <Button type="primary">Query</Button>
            </Form.Item>
          </Form>

          {status === 'error' && (
            <Alert
              type="error"
              showIcon
              message="QUERY_INVALID"
              description="The current filter combination is invalid. Reset filters and retry."
            />
          )}

          <Table<RecordItem>
            rowKey="key"
            pagination={{ pageSize: 5 }}
            dataSource={dataSource}
            locale={{
              emptyText: status === 'empty' ? 'No data found, try different filters.' : 'No data',
            }}
            columns={[
              { title: 'Project', dataIndex: 'project' },
              { title: 'Owner', dataIndex: 'owner' },
              {
                title: 'Status',
                dataIndex: 'status',
                render: (value: RecordItem['status']) => {
                  const color = value === 'Active' ? 'green' : value === 'Draft' ? 'blue' : 'default'
                  return <Tag color={color}>{value}</Tag>
                },
              },
            ]}
          />
        </Space>
      </Card>

      <Card title="Table State Matrix">
        <Typography.Paragraph className="!mb-0" type="secondary">
          States covered: loading, success, empty, partial, error.
        </Typography.Paragraph>
      </Card>
    </div>
  )
}
