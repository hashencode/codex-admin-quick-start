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
  Drawer,
  Dropdown,
  Form,
  Popconfirm,
  Popover,
  Space,
  Table,
  Tag,
  Typography,
  message,
  theme,
} from 'antd'
import type { MenuProps } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs, { type Dayjs } from 'dayjs'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { normalizeApiError, type ApiError } from '../../../infrastructure/http/api-client'
import { buildFormPageUrl } from '../../../routes/form-route-contract'
import { LIST_REFRESH_CHANNEL, LIST_REFRESH_EVENT } from '../../../shared/constants/list-refresh-channel'
import { useStandardPagination } from '../../../shared/hooks/use-standard-pagination'
import {
  TemplateListContent,
  TemplateListFilterForm,
  type TemplateListFilterField,
  useTemplateListFilters,
  useTemplateListController,
} from '../../../shared/template-kit/list'
import {
  fetchRuleList,
  type RuleItem,
  type RuleListFilters,
  type RuleListResponse,
  type RuleStatus,
} from './api'

void React

const statusMap: Record<RuleStatus, { text: string; color: string }> = {
  0: { text: '关闭', color: 'default' },
  1: { text: '运行中', color: 'processing' },
  2: { text: '已上线', color: 'success' },
  3: { text: '异常', color: 'error' },
}

type RuleSearchFormValues = {
  name?: string
  status?: RuleStatus
  statusDetail?: string
  updatedAt?: Dayjs
}

const allStatusDetailOptions = [
  { label: '超时', value: 'timeout' },
  { label: '参数错误', value: 'invalid-param' },
  { label: '权限不足', value: 'permission-denied' },
  { label: '上游不可用', value: 'upstream-unavailable' },
]

const waitWithAbort = (durationMs: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('aborted', 'AbortError'))
      return
    }

    const timer = window.setTimeout(() => {
      resolve()
    }, durationMs)

    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer)
        reject(new DOMException('aborted', 'AbortError'))
      },
      { once: true }
    )
  })

const loadStatusDetailOptions = async (values: Partial<RuleSearchFormValues>, signal: AbortSignal) => {
  await waitWithAbort(180, signal)

  const keyword = values.name?.trim().toLowerCase()
  if (!keyword) {
    return allStatusDetailOptions
  }

  return allStatusDetailOptions.filter((item) => item.label.toLowerCase().includes(keyword))
}

export const TableQueryPage = () => {
  const { token } = theme.useToken()
  const [form] = Form.useForm<RuleSearchFormValues>()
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
  const [deletedRuleKeys, setDeletedRuleKeys] = useState<string[]>([])
  const paginationMetaRef = useRef({ current: 1, pageSize: 10 })

const toFilters = (values: RuleSearchFormValues): RuleListFilters => ({
    name: values.name,
    status: typeof values.status === 'number' ? values.status : undefined,
    statusDetail: values.statusDetail?.trim() || undefined,
    updatedAt: dayjs.isDayjs(values.updatedAt) ? values.updatedAt.format('YYYY-MM-DD') : undefined,
  })

  const openFormPage = (mode: 'add' | 'modify' | 'readonly', resourceKey?: string) => {
    const url = buildFormPageUrl(mode, resourceKey)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const applyDeletedRules = useCallback(
    (response: RuleListResponse, nextDeletedRuleKeys?: string[]) => {
      const deletedKeySet = new Set(nextDeletedRuleKeys ?? deletedRuleKeys)
      return {
        ...response,
        data: response.data.filter((item) => !deletedKeySet.has(item.key)),
      }
    },
    [deletedRuleKeys]
  )
  const {
    filters,
    onSubmit: onSubmitFilters,
    onValuesChange: onValuesChangeFilters,
    onReset: onResetFilters,
  } = useTemplateListFilters<RuleSearchFormValues, RuleListFilters>({
    form,
    initialFilters: {},
    toFilters,
    autoApplyOnValuesChange: false,
  })

  const {
    response: listResponse,
    loading,
    error,
    showInitialLoading,
    showError,
    showEmpty,
    showPartial,
    load: loadRuleList,
  } = useTemplateListController<RuleListFilters, RuleListResponse, RuleItem, ApiError>({
    filters,
    request: fetchRuleList,
    selectItems: (response) => response?.data ?? [],
    isPartial: (response) => Boolean(response?.partial),
    mapError: normalizeApiError,
    onError: (requestError, requestFilters) => {
      console.error('[rule-list] fetch failed', {
        filters: requestFilters,
        current: paginationMetaRef.current.current,
        pageSize: paginationMetaRef.current.pageSize,
        error: requestError.message,
      })
    },
    transformResponse: applyDeletedRules,
    refreshChannel: {
      channelName: LIST_REFRESH_CHANNEL,
      eventType: LIST_REFRESH_EVENT.REFRESH_LIST,
    },
  })
  const tableData = listResponse?.data ?? []
  const { current, pageSize, pagination, resetPage } = useStandardPagination({
    total: tableData.length,
  })
  const handleSubmitFilters = useCallback(
    (values: RuleSearchFormValues) => {
      onSubmitFilters(values)
      resetPage()
    },
    [onSubmitFilters, resetPage]
  )
  const handleValuesChangeFilters = useCallback(
    (values: RuleSearchFormValues) => {
      void values
      onValuesChangeFilters(values)
    },
    [onValuesChangeFilters]
  )
  const handleResetFilters = useCallback(() => {
    onResetFilters()
    resetPage()
  }, [onResetFilters, resetPage])
  const tablePagination = useMemo(
    () => ({
      ...pagination,
      showTotal: (total: number) => `共 ${total} 条数据`,
    }),
    [pagination]
  )

  useEffect(() => {
    paginationMetaRef.current = { current, pageSize }
  }, [current, pageSize])

  const handleDeleteRule = useCallback(
    async (rule: RuleItem) => {
      const nextDeletedRuleKeys = deletedRuleKeys.includes(rule.key)
        ? deletedRuleKeys
        : [...deletedRuleKeys, rule.key]

      setDeletedRuleKeys(nextDeletedRuleKeys)
      setSelectedRows((rows) => rows.filter((item) => item.key !== rule.key))
      setDrawerRow((currentRow) => (currentRow?.key === rule.key ? null : currentRow))

      await loadRuleList({
        transformResponse: (response) => applyDeletedRules(response, nextDeletedRuleKeys),
      })
      void message.success(`已删除规则：${rule.name}`)
    },
    [applyDeletedRules, deletedRuleKeys, loadRuleList]
  )

  useEffect(() => {
    void loadRuleList({
      transformResponse: applyDeletedRules,
    })
  }, [applyDeletedRules, loadRuleList])

  const filterFields = useMemo<TemplateListFilterField<RuleSearchFormValues>[]>(
    () => [
      {
        type: 'input',
        name: 'name',
        label: '规则名称',
        inputProps: {
          placeholder: '请输入',
        },
      },
      {
        type: 'select',
        name: 'status',
        label: '状态',
        selectProps: {
          placeholder: '请选择',
        },
        options: [
          { label: '关闭', value: 0 },
          { label: '运行中', value: 1 },
          { label: '已上线', value: 2 },
          { label: '异常', value: 3 },
        ],
      },
      {
        type: 'select',
        name: 'statusDetail',
        label: '异常标签',
        visibleWhen: (values) => values.status === 3,
        dependsOn: ['name'],
        selectProps: {
          placeholder: '异步加载标签（演示）',
        },
        optionsLoader: async ({ values, signal }: { values: Partial<RuleSearchFormValues>; signal: AbortSignal }) =>
          loadStatusDetailOptions(values, signal),
      },
      {
        type: 'date',
        name: 'updatedAt',
        label: '更新时间',
        disabledWhen: (values) => values.status === 0,
      },
    ],
    []
  )

  const watchedFilterValues = Form.useWatch(
    (values) => values as Partial<RuleSearchFormValues>,
    form
  ) as Partial<RuleSearchFormValues> | undefined

  const visibleFilterValues = useMemo(
    () => watchedFilterValues ?? {},
    [watchedFilterValues]
  )

  const visibleFieldCount = useMemo(
    () =>
      filterFields.filter((field) => {
        if (!field.visibleWhen) {
          return true
        }

        return field.visibleWhen(visibleFilterValues)
      }).length,
    [filterFields, visibleFilterValues]
  )

  const searchColProps = useMemo(
    () => ({
      formItem: { xs: 24, sm: 12, md: 8, xl: 6 },
      labelItem: { xs: 9, sm: 7, md: 10, xl: 8 },
      inputItem: { xs: 15, sm: 17, md: 14, xl: 16 },
      actions: {
        xs: { span: 24 },
        sm: { span: 12, offset: (1 - (visibleFieldCount % 2)) * 12 },
        md: { span: 8, offset: (2 - (visibleFieldCount % 3)) * 8 },
        xl: { span: 6, offset: (3 - (visibleFieldCount % 4)) * 6 },
      },
    }),
    [visibleFieldCount]
  )

  const densityItems: MenuProps['items'] = [
    { key: 'large', label: '宽松' },
    { key: 'middle', label: '默认' },
    { key: 'small', label: '紧凑' },
  ]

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
      render: (value: RuleStatus) => <Tag color={statusMap[value].color}>{statusMap[value].text}</Tag>,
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
          <Button type="link" className="!p-0" onClick={() => openFormPage('readonly', record.key)}>
            查看
          </Button>
          <Button type="link" className="!p-0" onClick={() => openFormPage('modify', record.key)}>
            编辑
          </Button>
          <Popconfirm
            title="确认删除这条规则吗？"
            description="删除后将从当前列表中移除。"
            okText="确认删除"
            cancelText="取消"
            onConfirm={() => {
              void handleDeleteRule(record)
            }}
          >
            <Button type="link" danger className="!p-0">
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const visibleColumns = columns.filter(
    (column) => typeof column.key === 'string' && selectedColumnKeys.includes(column.key)
  )

  const tableNode = (
    <Table<RuleItem>
      className="rule-list-table"
      rowKey="key"
      dataSource={tableData}
      columns={visibleColumns}
      size={tableSize}
      pagination={tablePagination}
      loading={loading}
      rowSelection={{
        onChange: (_, rows) => setSelectedRows(rows),
      }}
    />
  )

  return (
    <div className="space-y-4 pb-20">
      <Typography.Title level={4} className="!mb-1">
        查询表格
      </Typography.Title>

      <Card variant="borderless">
        <TemplateListFilterForm<RuleSearchFormValues>
          form={form}
          fields={filterFields}
          fieldColProps={searchColProps.formItem}
          labelCol={searchColProps.labelItem}
          wrapperCol={searchColProps.inputItem}
          actionsColProps={searchColProps.actions}
          rowGutter={[
            { xs: 8, sm: 12, md: 16, lg: 16, xl: 16, xxl: 16 },
            { xs: 8, sm: 10, md: 12, lg: 12, xl: 12, xxl: 12 },
          ]}
          onSubmit={(values) => {
            handleSubmitFilters(values)
          }}
          onValuesChange={(values) => {
            handleValuesChangeFilters(values)
          }}
          onReset={handleResetFilters}
        />
      </Card>

      <Card
        variant="borderless"
        title="规则列表"
        extra={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openFormPage('add')}>
              新建
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                void loadRuleList({ showSuccess: true })
              }}
            />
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
        <TemplateListContent
          showInitialLoading={showInitialLoading}
          showError={showError}
          showPartial={showPartial}
          showEmpty={showEmpty}
          errorMessage={error?.message}
          partialMessage={listResponse?.partialMessage}
          onRetry={() => {
            void loadRuleList({ transformResponse: applyDeletedRules })
          }}
          onReloadPartial={() => {
            void loadRuleList({ transformResponse: applyDeletedRules })
          }}
          onResetEmpty={handleResetFilters}
          tableNode={tableNode}
        />
      </Card>

      {selectedRows.length > 0 && (
        <div
          className="fixed right-0 bottom-0 left-0 z-[11] px-6 py-3 backdrop-blur-[6px] lg:left-56"
          style={{
            borderTop: `1px solid ${token.colorBorderSecondary}`,
            background: token.colorBgElevated,
          }}
        >
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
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
