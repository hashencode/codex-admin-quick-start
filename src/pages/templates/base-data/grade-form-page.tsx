import { Button, Card, DatePicker, Form, Input, Select, Space, message } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import React, { useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { hasPermission } from '../../../infrastructure/auth/permissions'
import { normalizeApiError, type ApiError } from '../../../infrastructure/http/api-client'
import { useAuth } from '../../../infrastructure/auth/use-auth'
import { getFormModeViewModel, parseFormModeParams } from '../../../routes/form-route-contract'
import { TemplateFormStateGate, useTemplateFormController } from '../../../shared/template-kit/form'
import {
  createGrade,
  fetchGradeDetail,
  updateGrade,
  type GradeEntity,
  type GradePayload,
  type GradeStatus,
} from './api'

void React

type GradeFormValues = {
  id?: number
  campusId: number
  academicYear: Dayjs
  name: string
  status: GradeStatus
}

const defaultValues: Partial<GradeFormValues> = {
  campusId: 1,
  status: 'ACTIVE',
  academicYear: dayjs().startOf('year'),
}

const toFormValues = (entity: GradeEntity): GradeFormValues => ({
  id: entity.id,
  campusId: entity.campusId,
  academicYear: dayjs(entity.academicYear, 'YYYY'),
  name: entity.name,
  status: entity.status,
})

const toPayload = (values: GradeFormValues): GradePayload => ({
  campusId: Number(values.campusId),
  academicYear: values.academicYear.format('YYYY'),
  name: values.name.trim(),
  status: values.status,
})

export const GradeFormPage = () => {
  const [form] = Form.useForm<GradeFormValues>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { role } = useAuth()

  const parsedMode = useMemo(() => parseFormModeParams(searchParams), [searchParams])
  const modeView = useMemo(() => (parsedMode.ok ? getFormModeViewModel(parsedMode.mode) : null), [parsedMode])

  const permissionDenied = useMemo(() => {
    if (!parsedMode.ok) {
      return false
    }

    if (parsedMode.mode === 'readonly') {
      return !hasPermission(role, 'base-data.read')
    }

    return !hasPermission(role, 'base-data.write')
  }, [parsedMode, role])

  const {
    detailLoading,
    detailError,
    saveLoading,
    isReadonly,
    initializeForm,
    loadDetail,
    resetFormValues,
    submitFormValues,
  } = useTemplateFormController<GradeFormValues, GradeEntity, GradePayload, ApiError>({
    form,
    parsedMode,
    modeView,
    defaultValues,
    fetchDetail: fetchGradeDetail,
    createEntity: createGrade,
    updateEntity: async (resourceKey, payload) => {
      const id = Number(resourceKey)
      if (Number.isNaN(id)) {
        const invalidResourceKeyError = Object.assign(new Error('年级标识无效'), {
          code: 'ROUTE_PARAM_INVALID' as const,
        })
        throw invalidResourceKeyError
      }

      return updateGrade(id, payload)
    },
    toValues: toFormValues,
    toPayload,
    mapError: normalizeApiError,
  })

  useEffect(() => {
    void initializeForm()
  }, [initializeForm])

  return (
    <TemplateFormStateGate
      parsedMode={parsedMode}
      modeView={modeView}
      permissionDenied={permissionDenied}
      detailLoading={detailLoading}
      detailError={detailError}
      onBackToList={() => navigate('/base-data/grades')}
      onGoCreate={() => navigate('/dev/base-data/grade/form?mode=add')}
      onRetryDetail={() => {
        void loadDetail()
      }}
    >
      <Card variant="borderless" title="年级信息">
        <Form<GradeFormValues>
          form={form}
          layout="vertical"
          requiredMark={false}
          initialValues={defaultValues}
          className="mx-auto mt-2 max-w-[620px]"
          disabled={isReadonly || saveLoading}
          onFinish={async (values) => {
            if (isReadonly) {
              message.warning('查看模式不允许提交。')
              return
            }

            const submitResult = await submitFormValues(values)
            if (submitResult.success) {
              message.success(parsedMode.ok && parsedMode.mode === 'add' ? '创建成功' : '保存成功')
              navigate('/base-data/grades')
            } else {
              message.error(submitResult.error.message)
            }
          }}
        >
          <Form.Item name="id" hidden>
            <Input type="hidden" />
          </Form.Item>

          <Form.Item name="campusId" hidden>
            <Input type="hidden" />
          </Form.Item>

          <Form.Item label="学年" name="academicYear" rules={[{ required: true, message: '请选择学年' }]}>
            <DatePicker picker="year" format="YYYY" placeholder="请选择学年" className="w-full md:!w-[320px]" />
          </Form.Item>

          <Form.Item label="年级名称" name="name" rules={[{ required: true, message: '请输入年级名称' }]}>
            <Input placeholder="请输入年级名称" maxLength={64} />
          </Form.Item>

          <Form.Item label="年级状态" name="status" rules={[{ required: true, message: '请选择年级状态' }]}>
            <Select
              placeholder="请选择年级状态"
              options={[
                { value: 'ACTIVE', label: '启用' },
                { value: 'INACTIVE', label: '停用' },
              ]}
            />
          </Form.Item>

          {modeView?.showActions ? (
            <Form.Item className="!mb-0">
              <Space>
                <Button type="primary" htmlType="submit" loading={saveLoading}>
                  保存
                </Button>
                <Button htmlType="button" onClick={resetFormValues}>
                  重置
                </Button>
              </Space>
            </Form.Item>
          ) : null}
        </Form>
      </Card>
    </TemplateFormStateGate>
  )
}
