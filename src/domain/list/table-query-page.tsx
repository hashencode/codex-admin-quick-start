import {
  ColumnHeightOutlined,
  PlusOutlined,
  ReloadOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import {
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Drawer,
  Dropdown,
  Form,
  Input,
  Popover,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd'
import type { MenuProps } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs, { type Dayjs } from 'dayjs'
import { useMemo, useState } from 'react'

type RuleStatus = 0 | 1 | 2 | 3

type RuleItem = {
  key: string
  name: string
  desc: string
  callNo: number
  status: RuleStatus
  updatedAt: string
}

const ruleData: RuleItem[] = [
  {
    key: '1',
    name: 'TradeCode 0',
    desc: '这是一段描述',
    callNo: 100,
    status: 0,
    updatedAt: dayjs().subtract(1, 'hour').toISOString(),
  },
  {
    key: '2',
    name: 'TradeCode 1',
    desc: '这是一段描述',
    callNo: 220,
    status: 1,
    updatedAt: dayjs().subtract(4, 'hour').toISOString(),
  },
  {
    key: '3',
    name: 'TradeCode 2',
    desc: '这是一段描述',
    callNo: 310,
    status: 2,
    updatedAt: dayjs().subtract(1, 'day').toISOString(),
  },
  {
    key: '4',
    name: 'TradeCode 3',
    desc: '这是一段描述',
    callNo: 95,
    status: 3,
    updatedAt: dayjs().subtract(3, 'day').toISOString(),
  },
]

const statusMap: Record<RuleStatus, { text: string; color: string }> = {
  0: { text: '关闭', color: 'default' },
  1: { text: '运行中', color: 'processing' },
  2: { text: '已上线', color: 'success' },
  3: { text: '异常', color: 'error' },
}

export const TableQueryPage = () => {
  const [form] = Form.useForm()
  const [selectedRows, setSelectedRows] = useState<RuleItem[]>([])
  const [drawerRow, setDrawerRow] = useState<RuleItem | null>(null)
  const [tableSize, setTableSize] = useState<'small' | 'middle' | 'large'>('middle')
  const [selectedColumnKeys, setSelectedColumnKeys] = useState<string[]>([
    'name',
    'desc',
    'callNo',
    'status',
    'updatedAt',
    'action',
  ])
  const [filters, setFilters] = useState<{ name?: string; status?: RuleStatus; updatedAt?: Dayjs }>(
    {}
  )

  const tableData = useMemo(() => {
    return ruleData.filter((item) => {
      if (filters.name && !item.name.toLowerCase().includes(filters.name.toLowerCase()))
        return false
      if (filters.status !== undefined && item.status !== filters.status) return false
      if (
        filters.updatedAt &&
        dayjs(item.updatedAt).format('YYYY-MM-DD') !== filters.updatedAt.format('YYYY-MM-DD')
      )
        return false
      return true
    })
  }, [filters])

  const columns: ColumnsType<RuleItem> = [
    {
      key: 'name',
      title: '规则名称',
      dataIndex: 'name',
      render: (_, record) => (
        <Button type="link" className="!p-0" onClick={() => setDrawerRow(record)}>
          {record.name}
        </Button>
      ),
    },
    { key: 'desc', title: '描述', dataIndex: 'desc' },
    {
      key: 'callNo',
      title: '服务调用次数',
      dataIndex: 'callNo',
      sorter: (a, b) => a.callNo - b.callNo,
    },
    {
      key: 'status',
      title: '状态',
      dataIndex: 'status',
      render: (value: RuleStatus) => (
        <Tag color={statusMap[value].color}>{statusMap[value].text}</Tag>
      ),
    },
    {
      key: 'updatedAt',
      title: '上次调度时间',
      dataIndex: 'updatedAt',
      render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            className="!p-0"
            onClick={() => message.success(`配置 ${record.name}`)}
          >
            配置
          </Button>
          <a href="https://procomponents.ant.design" target="_blank" rel="noreferrer">
            订阅告警
          </a>
        </Space>
      ),
    },
  ]

  const visibleColumns = useMemo(
    () =>
      columns.filter(
        (column) => typeof column.key === 'string' && selectedColumnKeys.includes(column.key)
      ),
    [columns, selectedColumnKeys]
  )
  const densityItems: MenuProps['items'] = [
    { key: 'large', label: '宽松' },
    { key: 'middle', label: '默认' },
    { key: 'small', label: '紧凑' },
  ]
  const searchFieldCount = 3
  const searchColProps = {
    formItem: { xs: 24, sm: 12, md: 8, xl: 6 },
    labelItem: { xs: 9, sm: 7, md: 10, xl: 8 },
    inputItem: { xs: 15, sm: 17, md: 14, xl: 16 },
    actions: {
      xs: { span: 24 },
      sm: { span: 12, offset: (1 - (searchFieldCount % 2)) * 12 },
      md: { span: 8, offset: (2 - (searchFieldCount % 3)) * 8 },
      xl: { span: 6, offset: (3 - (searchFieldCount % 4)) * 6 },
    },
  }

  return (
    <div className="space-y-4 pb-20">
      <Typography.Title level={4} className="!mb-1">
        查询表格
      </Typography.Title>

      <Card variant="borderless">
        <Form
          form={form}
          layout="inline"
          className="w-full"
          onFinish={(values) => {
            setFilters({
              name: values.name,
              status: typeof values.status === 'number' ? (values.status as RuleStatus) : undefined,
              updatedAt: dayjs.isDayjs(values.updatedAt) ? values.updatedAt : undefined,
            })
          }}
          onValuesChange={(_, values) => {
            setFilters({
              name: values.name,
              status: typeof values.status === 'number' ? (values.status as RuleStatus) : undefined,
              updatedAt: dayjs.isDayjs(values.updatedAt) ? values.updatedAt : undefined,
            })
          }}
        >
          <Row
            className="w-full"
            gutter={[
              { xs: 8, sm: 12, md: 16, lg: 16, xl: 16, xxl: 16 },
              { xs: 8, sm: 10, md: 12, lg: 12, xl: 12, xxl: 12 },
            ]}
          >
            <Col {...searchColProps.formItem}>
              <Form.Item
                label="规则名称"
                name="name"
                className="!mb-0 !mr-0"
                labelCol={searchColProps.labelItem}
                wrapperCol={searchColProps.inputItem}
                labelAlign="right"
              >
                <Input allowClear placeholder="请输入" className="!w-full" />
              </Form.Item>
            </Col>
            <Col {...searchColProps.formItem}>
              <Form.Item
                label="状态"
                name="status"
                className="!mb-0 !mr-0"
                labelCol={searchColProps.labelItem}
                wrapperCol={searchColProps.inputItem}
                labelAlign="right"
              >
                <Select
                  allowClear
                  placeholder="请选择"
                  className="!w-full"
                  options={[
                    { label: '关闭', value: 0 },
                    { label: '运行中', value: 1 },
                    { label: '已上线', value: 2 },
                    { label: '异常', value: 3 },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col {...searchColProps.formItem}>
              <Form.Item
                label="更新时间"
                name="updatedAt"
                className="!mb-0 !mr-0"
                labelCol={searchColProps.labelItem}
                wrapperCol={searchColProps.inputItem}
                labelAlign="right"
              >
                <DatePicker className="!w-full" />
              </Form.Item>
            </Col>
            <Col {...searchColProps.actions}>
              <Form.Item className="!mb-0 !mr-0">
                <div className="flex justify-end gap-2">
                  <Button
                    htmlType="button"
                    onClick={() => {
                      form.resetFields()
                      setFilters({})
                    }}
                  >
                    重置
                  </Button>
                  <Button type="primary" htmlType="submit">
                    查询
                  </Button>
                </div>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>

      <Card
        variant="borderless"
        title="规则列表"
        extra={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => message.success('创建规则')}
            >
              新建
            </Button>
            <Button icon={<ReloadOutlined />} onClick={() => message.success('刷新成功')} />
            <Dropdown
              menu={{
                selectedKeys: [tableSize],
                items: densityItems,
                onClick: ({ key }) => setTableSize(key as 'small' | 'middle' | 'large'),
              }}
              trigger={['click']}
              placement="bottomRight"
            >
              <Button icon={<ColumnHeightOutlined />} />
            </Dropdown>
            <Popover
              trigger="click"
              placement="bottomRight"
              content={
                <Checkbox.Group
                  value={selectedColumnKeys}
                  onChange={(values) => setSelectedColumnKeys(values as string[])}
                >
                  <Space direction="vertical">
                    <Checkbox value="name">规则名称</Checkbox>
                    <Checkbox value="desc">描述</Checkbox>
                    <Checkbox value="callNo">服务调用次数</Checkbox>
                    <Checkbox value="status">状态</Checkbox>
                    <Checkbox value="updatedAt">上次调度时间</Checkbox>
                    <Checkbox value="action">操作</Checkbox>
                  </Space>
                </Checkbox.Group>
              }
            >
              <Button icon={<SettingOutlined />} />
            </Popover>
          </div>
        }
      >
        <Table<RuleItem>
          rowKey="key"
          dataSource={tableData}
          columns={visibleColumns}
          size={tableSize}
          pagination={{ pageSize: 5, size: 'middle' }}
          rowSelection={{
            onChange: (_, rows) => setSelectedRows(rows),
          }}
        />
      </Card>

      {selectedRows.length > 0 && (
        <div className="fixed right-3 bottom-[18px] left-3 z-[12] flex flex-col items-start gap-2.5 rounded-lg border border-[#dbeafe] bg-[#f0f7ff] px-4 py-3 lg:right-6 lg:left-[248px] lg:flex-row lg:items-center lg:justify-between">
          <div>
            已选择 <span className="font-medium">{selectedRows.length}</span> 项，服务调用总量{' '}
            <span className="font-medium">
              {selectedRows.reduce((sum, item) => sum + item.callNo, 0)}
            </span>
          </div>
          <Space>
            <Button onClick={() => message.success('批量删除成功')}>批量删除</Button>
            <Button type="primary" onClick={() => message.success('批量审批成功')}>
              批量审批
            </Button>
          </Space>
        </div>
      )}

      <Drawer
        width={560}
        open={Boolean(drawerRow)}
        onClose={() => setDrawerRow(null)}
        title={drawerRow?.name}
      >
        {drawerRow && (
          <div className="space-y-3">
            <Typography.Paragraph>
              <span className="font-medium">规则名称：</span>
              {drawerRow.name}
            </Typography.Paragraph>
            <Typography.Paragraph>
              <span className="font-medium">描述：</span>
              {drawerRow.desc}
            </Typography.Paragraph>
            <Typography.Paragraph>
              <span className="font-medium">调用量：</span>
              {drawerRow.callNo}
            </Typography.Paragraph>
            <Typography.Paragraph>
              <span className="font-medium">状态：</span>
              {statusMap[drawerRow.status].text}
            </Typography.Paragraph>
            <Typography.Paragraph>
              <span className="font-medium">更新时间：</span>
              {dayjs(drawerRow.updatedAt).format('YYYY-MM-DD HH:mm:ss')}
            </Typography.Paragraph>
          </div>
        )}
      </Drawer>
    </div>
  )
}
