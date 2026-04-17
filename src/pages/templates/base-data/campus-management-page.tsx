import {
  ColumnHeightOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  ReloadOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import {
  Button,
  Card,
  Checkbox,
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
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { hasPermission } from '../../../infrastructure/auth/permissions'
import { normalizeApiError, type ApiError } from '../../../infrastructure/http/api-client'
import { useAuth } from '../../../infrastructure/auth/use-auth'
import { useStandardPagination } from '../../../shared/hooks/use-standard-pagination'
import {
  TemplateListContent,
  TemplateListFilterForm,
  type TemplateListFilterField,
  useTemplateListController,
  useTemplateListFilters,
} from '../../../shared/template-kit/list'
import {
  fetchCampusList,
  updateCampusStatus,
  type CampusEntity,
  type CampusListFilters,
  type CampusListResponse,
  type CampusStatus,
} from './api'

void React

type CampusFilterValues = {
  code?: string
  name?: string
  status?: CampusStatus
}

const statusText: Record<CampusStatus, string> = {
  ACTIVE: '启用',
  INACTIVE: '停用',
}

const statusTagColor: Record<CampusStatus, { color: string }> = {
  ACTIVE: { color: 'success' },
  INACTIVE: { color: 'default' },
}

const toCampusFilters = (values: CampusFilterValues): CampusListFilters => ({
  code: values.code?.trim() || undefined,
  name: values.name?.trim() || undefined,
  status: values.status,
})

export const CampusManagementPage = () => {
  const { token } = theme.useToken()
  const [filterForm] = Form.useForm<CampusFilterValues>()
  const { role } = useAuth()
  const canWrite = hasPermission(role, 'base-data.write')

  const [tableSize, setTableSize] = useState<'small' | 'middle' | 'large'>('middle')
  const [selectedRows, setSelectedRows] = useState<CampusEntity[]>([])
  const [selectedColumnKeys, setSelectedColumnKeys] = useState<string[]>([
    'code',
    'name',
    'status',
    'leaderName',
    'phone',
    'action',
  ])
  const paginationMetaRef = useRef({ current: 1, pageSize: 10 })

  const openFormPage = (mode: 'add' | 'modify' | 'readonly', resourceKey?: string) => {
    const params = new URLSearchParams({ mode })
    if (resourceKey) {
      params.set('id', resourceKey)
    }
    const url = `/base-data/campuses/form?${params.toString()}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const {
    filters,
    onSubmit: onSubmitFilters,
    onValuesChange: onValuesChangeFilters,
    onReset: onResetFilters,
  } = useTemplateListFilters<CampusFilterValues, CampusListFilters>({
    form: filterForm,
    initialFilters: {},
    toFilters: toCampusFilters,
  })

  const {
    response,
    loading,
    error,
    showInitialLoading,
    showError,
    showEmpty,
    showPartial,
    load: loadCampusList,
  } = useTemplateListController<CampusListFilters, CampusListResponse, CampusEntity, ApiError>({
    filters,
    request: fetchCampusList,
    selectItems: (listResponse) => listResponse?.data ?? [],
    isPartial: (listResponse) => Boolean(listResponse?.partial),
    mapError: normalizeApiError,
    onError: (requestError, requestFilters) => {
      console.error('[campus-list] fetch failed', {
        filters: requestFilters,
        current: paginationMetaRef.current.current,
        pageSize: paginationMetaRef.current.pageSize,
        error: requestError.message,
      })
    },
  })

  const tableData = response?.data ?? []
  const { current, pageSize, pagination, resetPage } = useStandardPagination({
    total: tableData.length,
  })

  useEffect(() => {
    paginationMetaRef.current = { current, pageSize }
  }, [current, pageSize])

  useEffect(() => {
    void loadCampusList()
  }, [loadCampusList])

  const handleSubmitFilters = useCallback(
    (values: CampusFilterValues) => {
      onSubmitFilters(values)
      resetPage()
    },
    [onSubmitFilters, resetPage]
  )

  const handleValuesChangeFilters = useCallback(
    (values: CampusFilterValues) => {
      onValuesChangeFilters(values)
      resetPage()
    },
    [onValuesChangeFilters, resetPage]
  )

  const handleResetFilters = useCallback(() => {
    onResetFilters()
    resetPage()
  }, [onResetFilters, resetPage])

  const handleDeleteCampus = useCallback(
    async (campus: CampusEntity) => {
      try {
        await updateCampusStatus(campus.id, 'INACTIVE')
        message.success(`已删除校区：${campus.name}`)
        setSelectedRows((rows) => rows.filter((item) => item.id !== campus.id))
        await loadCampusList()
      } catch (requestError) {
        const apiError = normalizeApiError(requestError)
        message.error(apiError.message)
      }
    },
    [loadCampusList]
  )

  const handleBatchDisable = async () => {
    if (selectedRows.length === 0) {
      message.info('请先选择需要删除的校区')
      return
    }

    try {
      await Promise.all(selectedRows.map((campus) => updateCampusStatus(campus.id, 'INACTIVE')))
      setSelectedRows([])
      message.success(`已批量删除 ${selectedRows.length} 个校区`)
      await loadCampusList()
    } catch (requestError) {
      const apiError = normalizeApiError(requestError)
      message.error(apiError.message)
    }
  }

  const filterFields = useMemo<TemplateListFilterField<CampusFilterValues>[]>(
    () => [
      {
        type: 'input',
        name: 'code',
        label: '校区编码',
        inputProps: { placeholder: '请输入' },
      },
      {
        type: 'input',
        name: 'name',
        label: '校区名称',
        inputProps: { placeholder: '请输入' },
      },
      {
        type: 'select',
        name: 'status',
        label: '状态',
        selectProps: { placeholder: '请选择' },
        options: [
          { label: '启用', value: 'ACTIVE' },
          { label: '停用', value: 'INACTIVE' },
        ],
      },
    ],
    []
  )

  const densityItems: MenuProps['items'] = [
    { key: 'large', label: '宽松' },
    { key: 'middle', label: '默认' },
    { key: 'small', label: '紧凑' },
  ]

  const columns = useMemo<ColumnsType<CampusEntity>>(
    () => [
      { key: 'code', title: '校区编码', dataIndex: 'code' },
      { key: 'name', title: '校区名称', dataIndex: 'name' },
      {
        key: 'status',
        title: '状态',
        dataIndex: 'status',
        render: (value: CampusStatus) => <Tag color={statusTagColor[value].color}>{statusText[value]}</Tag>,
      },
      { key: 'leaderName', title: '负责人', dataIndex: 'leaderName' },
      { key: 'phone', title: '联系电话', dataIndex: 'phone' },
      {
        key: 'action',
        title: '操作',
        render: (_, record) => (
          <Space>
            <Button type="link" className="!p-0" icon={<EyeOutlined />} onClick={() => openFormPage('readonly', String(record.id))}>
              查看
            </Button>
            {canWrite ? (
              <Button type="link" className="!p-0" icon={<EditOutlined />} onClick={() => openFormPage('modify', String(record.id))}>
                编辑
              </Button>
            ) : null}
            {canWrite ? (
              <Popconfirm
                title="确认删除该校区吗？"
                okText="确认删除"
                cancelText="取消"
                onConfirm={() => {
                  void handleDeleteCampus(record)
                }}
              >
                <Button type="link" danger className="!p-0" icon={<DeleteOutlined />}>
                  删除
                </Button>
              </Popconfirm>
            ) : null}
          </Space>
        ),
      },
    ],
    [canWrite, handleDeleteCampus]
  )

  const visibleColumns = columns.filter(
    (column) => typeof column.key === 'string' && selectedColumnKeys.includes(column.key)
  )

  const tablePagination = useMemo(
    () => ({
      ...pagination,
      showQuickJumper: true,
      showSizeChanger: true,
      showTotal: (total: number) => `共 ${total} 条数据`,
    }),
    [pagination]
  )

  const tableNode = (
    <Table<CampusEntity>
      className="rule-list-table"
      rowKey="id"
      dataSource={tableData}
      columns={visibleColumns}
      size={tableSize}
      loading={loading}
      pagination={tablePagination}
      rowSelection={
        canWrite
          ? {
              onChange: (_, rows) => setSelectedRows(rows),
            }
          : undefined
      }
    />
  )

  return (
    <div className="space-y-4 pb-20">
      <Typography.Title level={4} className="!mb-1">
        校区管理
      </Typography.Title>

      <Card variant="borderless">
        <TemplateListFilterForm<CampusFilterValues>
          form={filterForm}
          fields={filterFields}
          fieldColProps={{ xs: 24, sm: 12, md: 8, xl: 6 }}
          labelCol={{ xs: 9, sm: 7, md: 10, xl: 8 }}
          wrapperCol={{ xs: 15, sm: 17, md: 14, xl: 16 }}
          actionsColProps={{ xs: 24, sm: 12, md: 8, xl: 6 }}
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
        title="校区列表"
        extra={
          <div className="flex flex-wrap items-center justify-end gap-2">
            {canWrite ? (
              <Button type="primary" icon={<PlusOutlined />} onClick={() => openFormPage('add')}>
                新建校区
              </Button>
            ) : null}
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                void loadCampusList({ showSuccess: true })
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
                <Checkbox.Group value={selectedColumnKeys} onChange={(values) => setSelectedColumnKeys(values as string[])}>
                  <Space direction="vertical">
                    <Checkbox value="code">校区编码</Checkbox>
                    <Checkbox value="name">校区名称</Checkbox>
                    <Checkbox value="status">状态</Checkbox>
                    <Checkbox value="leaderName">负责人</Checkbox>
                    <Checkbox value="phone">联系电话</Checkbox>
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
          partialMessage={response?.partialMessage}
          onRetry={() => {
            void loadCampusList()
          }}
          onReloadPartial={() => {
            void loadCampusList()
          }}
          onResetEmpty={handleResetFilters}
          copy={{
            loadingTitle: '正在加载校区列表...',
            errorTitle: '校区列表加载失败',
            errorDescription: '请检查网络连接或稍后重试。',
            partialTitle: '校区列表数据不完整',
            partialDescription: '请尝试重新加载完整数据。',
            partialActionLabel: '重新加载',
            emptyTitle: '当前筛选条件下没有校区数据',
            emptyDescription: '请尝试调整筛选条件后重新查询。',
            emptyActionLabel: '重置筛选',
          }}
          tableNode={tableNode}
        />
      </Card>

      {canWrite && selectedRows.length > 0 ? (
        <div
          className="fixed right-0 bottom-0 left-0 z-[11] px-6 py-3 backdrop-blur-[6px] lg:left-56"
          style={{
            borderTop: `1px solid ${token.colorBorderSecondary}`,
            background: token.colorBgElevated,
          }}
        >
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <div>
              已选择 <span className="font-medium">{selectedRows.length}</span> 项
            </div>
            <Space>
              <Button onClick={() => void handleBatchDisable()}>批量删除</Button>
            </Space>
          </div>
        </div>
      ) : null}
    </div>
  )
}
