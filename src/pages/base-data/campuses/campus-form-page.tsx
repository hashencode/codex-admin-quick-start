import { Button, Card, Form, Input, Select, Space, message } from 'antd'
import React, { useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { hasPermission } from '../../../infrastructure/auth/permissions'
import { normalizeApiError, type ApiError } from '../../../infrastructure/http/api-client'
import { useAuth } from '../../../infrastructure/auth/use-auth'
import { getFormModeViewModel, parseFormModeParams } from '../../../routes/form-route-contract'
import { TemplateFormStateGate, useTemplateFormController } from '../../../shared/template-kit/form'
import {
  createCampus,
  fetchCampusDetail,
  updateCampus,
  type CampusEntity,
  type CampusPayload,
  type CampusStatus,
} from '../api'

void React

type CampusFormValues = {
  code: string
  name: string
  status: CampusStatus
  leaderName?: string
  phone?: string
}

const defaultValues: Partial<CampusFormValues> = {
  status: 'ACTIVE',
}

const toFormValues = (entity: CampusEntity): CampusFormValues => ({
  code: entity.code,
  name: entity.name,
  status: entity.status,
  leaderName: entity.leaderName,
  phone: entity.phone,
})

const toPayload = (values: CampusFormValues): CampusPayload => ({
  code: values.code.trim(),
  name: values.name.trim(),
  status: values.status,
  leaderName: values.leaderName?.trim() || undefined,
  phone: values.phone?.trim() || undefined,
})

export const CampusFormPage = () => {
  const [form] = Form.useForm<CampusFormValues>()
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
  } = useTemplateFormController<CampusFormValues, CampusEntity, CampusPayload, ApiError>({
    form,
    parsedMode,
    modeView,
    defaultValues,
    fetchDetail: fetchCampusDetail,
    createEntity: createCampus,
    updateEntity: async (resourceKey, payload) => {
      const id = Number(resourceKey)
      if (Number.isNaN(id)) {
        const invalidResourceKeyError = Object.assign(new Error('校区标识无效'), {
          code: 'ROUTE_PARAM_INVALID' as const,
        })
        throw invalidResourceKeyError
      }

      return updateCampus(id, payload)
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
      onBackToList={() => navigate('/base-data/campuses')}
      onGoCreate={() => navigate('/base-data/campuses/form?mode=add')}
      onRetryDetail={() => {
        void loadDetail()
      }}
    >
      <Card variant="borderless" title="校区信息">
        <Form<CampusFormValues>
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
              navigate('/base-data/campuses')
            } else {
              message.error(submitResult.error.message)
            }
          }}
        >
          <Form.Item label="校区编码" name="code" rules={[{ required: true, message: '请输入校区编码' }]}>
            <Input placeholder="请输入校区编码" maxLength={32} />
          </Form.Item>

          <Form.Item label="校区名称" name="name" rules={[{ required: true, message: '请输入校区名称' }]}>
            <Input placeholder="请输入校区名称" maxLength={64} />
          </Form.Item>

          <Form.Item label="校区状态" name="status" rules={[{ required: true, message: '请选择校区状态' }]}>
            <Select
              placeholder="请选择校区状态"
              options={[
                { value: 'ACTIVE', label: '启用' },
                { value: 'INACTIVE', label: '停用' },
              ]}
            />
          </Form.Item>

          <Form.Item label="负责人" name="leaderName">
            <Input placeholder="请输入负责人" maxLength={32} />
          </Form.Item>

          <Form.Item label="联系电话" name="phone">
            <Input placeholder="请输入联系电话" maxLength={32} />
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
