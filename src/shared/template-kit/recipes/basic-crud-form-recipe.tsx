import { Card, Form } from 'antd'
import React from 'react'
import { PageHeaderWithBack } from '../../components/form-page-header'
import { FormSubmitToolbar } from '../../components/form-submit-toolbar'
import {
  FORM_CONTENT_ALIGN_CLASS_NAME,
  resolveFormContentWidthClassName,
} from '../form/form-content-width'
import type { BasicCrudFormSpec } from '../specs/basic-crud-form-spec'
import { TemplateFormStateGate } from '../form/template-form-state-gate'

void React

export const BasicCrudFormRecipe = <TValues extends object>({ spec }: { spec: BasicCrudFormSpec<TValues> }) => {
  return (
    <TemplateFormStateGate
      parsedMode={spec.parsedMode}
      modeView={spec.modeView}
      permissionDenied={spec.permissionDenied}
      detailLoading={spec.detailLoading}
      detailError={spec.detailError}
      onBackToList={spec.onBackToList}
      onRetryDetail={spec.onRetryDetail}
    >
      <div className="space-y-4 pb-20">
        <PageHeaderWithBack title={spec.title} onBack={spec.onBackToList} />
        <Card>
          <Form<TValues>
            form={spec.form}
            layout="vertical"
            initialValues={spec.initialValues}
            className={`${FORM_CONTENT_ALIGN_CLASS_NAME} mt-2 ${resolveFormContentWidthClassName(spec)}`}
            disabled={spec.isReadonly || spec.saveLoading}
            onFinish={spec.onSubmit}
          >
            {spec.stateCopy.readonlyNotice && spec.isReadonly ? (
              <div
                className="mb-4 rounded-lg border px-3 py-2 text-sm"
                style={{
                  borderColor: 'var(--status-info-border)',
                  background: 'var(--status-info-bg)',
                  color: 'var(--text-primary)',
                }}
              >
                {spec.stateCopy.readonlyNotice}
              </div>
            ) : null}

            {spec.renderFields()}
            {spec.renderAfterForm ?? null}

            {spec.modeView?.showActions ? (
              <FormSubmitToolbar
                submitHtmlType="submit"
                submitLoading={spec.saveLoading}
                onReset={spec.onResetAll}
              />
            ) : null}
          </Form>
        </Card>
      </div>
    </TemplateFormStateGate>
  )
}
