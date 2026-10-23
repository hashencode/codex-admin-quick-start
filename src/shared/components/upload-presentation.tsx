import './upload-presentation.css'

import { CloudUploadOutlined } from '@ant-design/icons'
import { Button, Upload, theme } from 'antd'
import type { UploadProps } from 'antd'
import classNames from 'classnames'
import { FileUp } from 'lucide-react'
import React from 'react'

void React

export type UploadDisplayMode = 'button' | 'card' | 'dragger'

export const UploadTrigger = ({
  displayMode,
  text,
  icon,
  hint,
  disabled,
  describedBy,
}: {
  displayMode: UploadDisplayMode
  text?: React.ReactNode
  icon?: React.ReactNode
  hint?: React.ReactNode
  disabled?: boolean
  describedBy?: string
}) => {
  if (displayMode === 'dragger') {
    return (
      <div className="flex min-h-[120px] flex-col items-center justify-center text-center">
        <span className="mb-2 flex items-center justify-center">
          {icon ?? <FileUp size={30} strokeWidth={1.5} />}
        </span>
        <p className="ant-upload-text">{text ?? '点击或拖拽文件至此区域'}</p>
        {hint ? <p className="ant-upload-hint">{hint}</p> : null}
      </div>
    )
  }
  if (displayMode === 'card') {
    return icon ?? <FileUp aria-label="上传" color="currentColor" size={30} strokeWidth={1.5} />
  }
  return (
    <Button
      disabled={disabled}
      aria-describedby={describedBy}
      icon={icon ?? <CloudUploadOutlined aria-hidden />}
    >
      {text ?? '上传文件'}
    </Button>
  )
}

export const UploadPresentation = ({
  displayMode,
  uploadProps,
  error,
  errorId,
  helperText,
  children,
}: {
  displayMode: UploadDisplayMode
  uploadProps: UploadProps & React.AriaAttributes
  error?: React.ReactNode
  errorId?: string
  helperText?: React.ReactNode
  children?: React.ReactNode
}) => {
  const { token } = theme.useToken()
  const Component = displayMode === 'dragger' ? Upload.Dragger : Upload
  return (
    <>
      <Component
        {...uploadProps}
        className={classNames(
          'ax-upload-presentation',
          `ax-upload-presentation--${displayMode}`,
          uploadProps.className
        )}
      >
        {children}
      </Component>
      {error ? (
        <div id={errorId} role="alert" className="mt-1" style={{ color: token.colorError }}>
          {error}
        </div>
      ) : null}
      {helperText ? <div className="mt-2 text-description">{helperText}</div> : null}
    </>
  )
}
