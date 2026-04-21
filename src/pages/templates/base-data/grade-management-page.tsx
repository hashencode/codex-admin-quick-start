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
  theme,
} from 'antd'
import type { MenuProps } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs, { type Dayjs } from 'dayjs'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { hasPermission } from '../../../infrastructure/auth/permissions'
import { normalizeApiError, type ApiError } from '../../../infrastructure/http/api-client'
import { useAuth } from '../../../infrastructure/auth/use-auth'
import { useStandardPagination } from '../../../shared/hooks/use-standard-pagination'
import { useBatchStatusAction, useCrudFormNavigation } from '../../../shared/template-kit/hooks'
import {
  buildSearchGridProps,
  TemplateListContent,
  TemplateListFilterForm,
  type TemplateListFilterField,
  useTemplateListController,
  useTemplateListFilters,
} from '../../../shared/template-kit/list'
import {
  fetchGradeList,
  updateGradeStatus,
  type GradeEntity,
  type GradeListFilters,
  type GradeListResponse,
  type GradeStatus,
} from './api'

void React

type GradeFilterValues = {
  academicYear?: Dayjs
  name?: string
  status?: GradeStatus
}

const statusText: Record<GradeStatus, string> = {
  ACTIVE: '启用',
  INACTIVE: '停用',
}

const statusTagColor: Record<GradeStatus, { color: string }> = {
  ACTIVE: { color: 'success' },
  INACTIVE: { color: 'default' },
}

const toGradeFilters = (values: GradeFilterValues): GradeListFilters => ({
  academicYear: dayjs.isDayjs(values.academicYear) ? values.academicYear.format('YYYY') : undefined,
  name: values.name?.trim() || undefined,
  status: values.status,
})

export const GradeManagementPage = () => {
  const { token } = theme.useToken()
  const [filterForm] = Form.useForm<GradeFilterValues>()
  const { role } = useAuth()
  const canWrite = hasPermission(role, 'base-data.write')

  const [tableSize, setTableSize] = useState<'small' | 'middle' | 'large'>('middle')
  const [selectedRows, setSelectedRows] = useState<GradeEntity[]>([])
  const [selectedColumnKeys, setSelectedColumnKeys] = useState<string[]>([
    'id',
    'campusId',
    'academicYear',
    'name',
    'status',
    'action',
  ])
  const paginationMetaRef = useRef({ current: 1, pageSize: 10 })
  const { openFormPage } = useCrudFormNavigation('/dev/base-data/grade/form')

  const {
    filters,
    onSubmit: onSubmitFilters,
    onValuesChange: onValuesChangeFilters,
    onReset: onResetFilters,
  } = useTemplateListFilters<GradeFilterValues, GradeListFilters>({
    form: filterForm,
    initialFilters: {},
    toFilters: toGradeFilters,
    autoApplyOnValuesChange: false,
  })

  const {
    response,
    loading,
    error,
    showInitialLoading,
    showError,
    showEmpty,
    showPartial,
    load: loadGradeList,
  } = useTemplateListController<GradeListFilters, GradeListResponse, GradeEntity, ApiError>({
    filters,
    request: fetchGradeList,
    selectItems: (listResponse) => listResponse?.data ?? [],
    isPartial: (listResponse) => Boolean(listResponse?.partial),
    mapError: normalizeApiError,
    onError: (requestError, requestFilters) => {
      console.error('[grade-list] fetch failed', {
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
    void loadGradeList()
  }, [loadGradeList])

  const handleSubmitFilters = useCallback(
    (values: GradeFilterValues) => {
      onSubmitFilters(values)
      resetPage()
    },
    [onSubmitFilters, resetPage]
  )

  const handleValuesChangeFilters = useCallback(
    (values: GradeFilterValues) => {
      onValuesChangeFilters(values)
      resetPage()
    },
    [onValuesChangeFilters, resetPage]
  )

  const handleResetFilters = useCallback(() => {
    onResetFilters()
    resetPage()
  }, [onResetFilters, resetPage])

  const { handleSingleStatusAction, handleBatchStatusAction } = useBatchStatusAction<
    GradeEntity,
    GradeStatus,
    ApiError
  >({
    entityLabel: '年级',
    statusValue: 'INACTIVE',
    emptySelectionMessage: '请先选择需要删除的年级',
    updateStatus: updateGradeStatus,
    reload: loadGradeList,
    mapError: normalizeApiError,
  })

  const filterFields = useMemo<TemplateListFilterField<GradeFilterValues>[]>(
    () => [
      {
        type: 'date',
        name: 'academicYear',
        label: '学年',
        datePickerProps: {
          picker: 'year',
          format: 'YYYY',
          placeholder: '请选择学年',
        },
      },
      {
        type: 'input',
        name: 'name',
        label: '年级名称',
        inputProps: { placeholder: '请输入年级名称' },
      },
      {
        type: 'select',
        name: 'status',
        label: '年级状态',
        selectProps: { placeholder: '请选择年级状态' },
        options: [
          { label: '启用', value: 'ACTIVE' },
          { label: '停用', value: 'INACTIVE' },
        ],
      },
    ],
    []
  )

  const watchedFilterValues = Form.useWatch(
    (values) => values as Partial<GradeFilterValues>,
    filterForm
  ) as Partial<GradeFilterValues> | undefined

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

  const searchColProps = useMemo(() => buildSearchGridProps(visibleFieldCount), [visibleFieldCount])

  const densityItems: MenuProps['items'] = [
    { key: 'large', label: '宽松' },
    { key: 'middle', label: '默认' },
    { key: 'small', label: '紧凑' },
  ]

  const columns = useMemo<ColumnsType<GradeEntity>>(
    () => [
      { key: 'id', title: '年级ID', dataIndex: 'id' },
      { key: 'campusId', title: '所属校区ID', dataIndex: 'campusId' },
      { key: 'academicYear', title: '学年', dataIndex: 'academicYear' },
      { key: 'name', title: '年级名称', dataIndex: 'name' },
      {
        key: 'status',
        title: '年级状态',
        dataIndex: 'status',
        render: (value: GradeStatus) => <Tag color={statusTagColor[value].color}>{statusText[value]}</Tag>,
      },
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
                title="确认删除该年级吗？"
                okText="确认删除"
                cancelText="取消"
                onConfirm={() => {
                  void handleSingleStatusAction(record, setSelectedRows)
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
    [canWrite, handleSingleStatusAction, openFormPage]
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
    <Table<GradeEntity>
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
        年级管理
      </Typography.Title>

      <Card variant="borderless">
        <TemplateListFilterForm<GradeFilterValues>
          form={filterForm}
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
        title="年级列表"
        extra={
          <div className="flex flex-wrap items-center justify-end gap-2">
            {canWrite ? (
              <Button type="primary" icon={<PlusOutlined />} onClick={() => openFormPage('add')}>
                新建年级
              </Button>
            ) : null}
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                void loadGradeList({ showSuccess: true })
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
                    <Checkbox value="id">年级ID</Checkbox>
                    <Checkbox value="campusId">所属校区ID</Checkbox>
                    <Checkbox value="academicYear">学年</Checkbox>
                    <Checkbox value="name">年级名称</Checkbox>
                    <Checkbox value="status">年级状态</Checkbox>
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
            void loadGradeList()
          }}
          onReloadPartial={() => {
            void loadGradeList()
          }}
          onResetEmpty={handleResetFilters}
          copy={{
            loadingTitle: '正在加载年级列表...',
            errorTitle: '年级列表加载失败',
            errorDescription: '请检查网络连接或稍后重试。',
            partialTitle: '年级列表数据不完整',
            partialDescription: '请尝试重新加载完整数据。',
            partialActionLabel: '重新加载',
            emptyTitle: '当前筛选条件下没有年级数据',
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
              <Button onClick={() => void handleBatchStatusAction(selectedRows, setSelectedRows)}>批量删除</Button>
            </Space>
          </div>
        </div>
      ) : null}
    </div>
  )
}
