import './upload-form-item.css'

import { FileUp } from 'lucide-react'
import { Image, Upload, message } from 'antd'
import classNames from 'classnames'
import type { UploadFile, UploadProps } from 'antd'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

void React

export type UploadFormItemValue = string | string[]

export type UploadFormItemProps = Omit<
  UploadProps,
  'customRequest' | 'fileList' | 'onChange' | 'onPreview' | 'onRemove'
> & {
  value?: UploadFormItemValue
  onChange?: (value?: UploadFormItemValue) => void
  uploadFile: (file: File) => Promise<string>
  fileSizeLimitMB?: number
  readonly?: boolean
  tooltip?: React.ReactNode
  uploadText?: string
}

const DEFAULT_ACCEPT = '.pdf,.jpg,.jpeg,.png'
const DEFAULT_FILE_SIZE_LIMIT_MB = 10
const DEFAULT_UPLOAD_TEXT = '上传'
const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.gif', '.webp']

export const normalizeUploadUrl = (value: string) => {
  const trimmedValue = value.trim()
  if (!trimmedValue) {
    return ''
  }

  if (trimmedValue.startsWith('//')) {
    return `https:${trimmedValue}`
  }

  if (/^(https?:|data:|blob:|\/)/i.test(trimmedValue)) {
    return trimmedValue
  }

  const firstPathSegment = trimmedValue.split('/')[0] ?? ''
  if (firstPathSegment.includes('.')) {
    return `https://${trimmedValue}`
  }

  return trimmedValue
}

const isImageAsset = (value: string) => {
  const lower = value.split(/[?#]/)[0]?.toLowerCase() ?? ''
  return IMAGE_EXTENSIONS.some((extension) => lower.endsWith(extension))
}

const readFileNameFromUrl = (url: string) => {
  const rawName = url.split(/[?#]/)[0]?.split('/').pop() || '已上传文件'

  try {
    return decodeURIComponent(rawName)
  } catch {
    return rawName
  }
}

const toUploadFile = (url: string): UploadFile => ({
  uid: normalizeUploadUrl(url),
  name: readFileNameFromUrl(normalizeUploadUrl(url)),
  status: 'done',
  url: normalizeUploadUrl(url),
})

const readUploadFileUid = (file: File & { uid?: string }) => {
  return file.uid || `${file.name}-${file.lastModified}-${file.size}`
}

const normalizeValueToUrls = (value: UploadFormItemValue | undefined, multipleMode: boolean) => {
  if (!value) {
    return []
  }

  if (Array.isArray(value)) {
    return value.filter(Boolean)
  }

  if (!multipleMode) {
    return [value]
  }

  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

const toUploadValue = (fileList: UploadFile[], multipleMode: boolean): UploadFormItemValue | undefined => {
  const urls = fileList
    .map((item) => item.url)
    .filter((item): item is string => typeof item === 'string' && item.length > 0)

  if (multipleMode) {
    return urls
  }

  return urls[0]
}

const isSameUploadValue = (
  left: UploadFormItemValue | undefined,
  right: UploadFormItemValue | undefined,
  multipleMode: boolean
) => {
  const leftUrls = normalizeValueToUrls(left, multipleMode).map(normalizeUploadUrl).sort()
  const rightUrls = normalizeValueToUrls(right, multipleMode).map(normalizeUploadUrl).sort()
  return leftUrls.length === rightUrls.length && leftUrls.every((item, index) => item === rightUrls[index])
}

const normalizeUploadError = (error: unknown) => {
  return error instanceof Error ? error : new Error('上传失败，请稍后重试。')
}

const areUploadFileListsEqual = (left: UploadFile[], right: UploadFile[]) =>
  left.length === right.length && left.every((item, index) => {
    const other = right[index]
    return item.uid === other?.uid && item.name === other.name && item.status === other.status && item.url === other.url
  })

export const UploadFormItem = ({
  value,
  onChange,
  uploadFile,
  fileSizeLimitMB = DEFAULT_FILE_SIZE_LIMIT_MB,
  readonly = false,
  tooltip,
  uploadText = DEFAULT_UPLOAD_TEXT,
  accept = DEFAULT_ACCEPT,
  maxCount = 1,
  listType = 'picture-card',
  className,
  disabled,
  showUploadList,
  children,
  ...restProps
}: UploadFormItemProps) => {
  const multipleMode = Boolean(restProps.multiple) || maxCount > 1
  const effectiveDisabled = readonly || disabled
  const [fileList, setFileList] = useState<UploadFile[]>(() =>
    normalizeValueToUrls(value, multipleMode).map(toUploadFile)
  )
  const fileListRef = useRef(fileList)
  const lastEmittedValueRef = useRef<UploadFormItemValue | undefined>(value)
  const mountedRef = useRef(true)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewImage, setPreviewImage] = useState('')

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const replaceFileList = useCallback((updater: (current: UploadFile[]) => UploadFile[]) => {
    const current = fileListRef.current
    const nextFileList = updater(current)
    if (nextFileList === current) {
      return current
    }

    fileListRef.current = nextFileList
    setFileList(nextFileList)
    return nextFileList
  }, [])

  useEffect(() => {
    const valueFiles = normalizeValueToUrls(value, multipleMode).map(toUploadFile)
    const pendingFiles = isSameUploadValue(value, lastEmittedValueRef.current, multipleMode)
      ? fileListRef.current.filter((item) => item.status === 'uploading')
      : []
    const nextFileList = [
      ...valueFiles,
      ...pendingFiles.filter((pendingFile) => !valueFiles.some((item) => item.uid === pendingFile.uid)),
    ].slice(0, maxCount)
    replaceFileList((current) => areUploadFileListsEqual(current, nextFileList) ? current : nextFileList)
  }, [maxCount, multipleMode, replaceFileList, value])

  const emitChange = useCallback(
    (nextFileList: UploadFile[]) => {
      const nextValue = toUploadValue(nextFileList, multipleMode)
      lastEmittedValueRef.current = nextValue
      onChange?.(nextValue)
    },
    [multipleMode, onChange]
  )

  const mergedShowUploadList = useMemo<UploadProps['showUploadList']>(() => {
    if (showUploadList === false) {
      return false
    }

    if (typeof showUploadList === 'object') {
      return {
        ...showUploadList,
        showRemoveIcon: !effectiveDisabled && showUploadList.showRemoveIcon !== false,
      }
    }

    return {
      showPreviewIcon: true,
      showRemoveIcon: !effectiveDisabled,
    }
  }, [effectiveDisabled, showUploadList])

  const handlePreview = useCallback((file: UploadFile) => {
    if (!file.url) {
      return
    }

    if (isImageAsset(file.url)) {
      setPreviewImage(file.url)
      setPreviewOpen(true)
      return
    }

    window.open(file.url, '_blank', 'noopener,noreferrer')
  }, [])

  const handleRemove = useCallback<NonNullable<UploadProps['onRemove']>>(
    (target) => {
      if (effectiveDisabled) {
        return false
      }

      const nextFileList = replaceFileList((current) => current.filter((item) => item.uid !== target.uid))
      emitChange(nextFileList)
      return true
    },
    [effectiveDisabled, emitChange, replaceFileList]
  )

  const handleCustomRequest = useCallback<NonNullable<UploadProps['customRequest']>>(
    async ({ file, onError, onSuccess }) => {
      const rawFile = file as File & { uid?: string }
      const fileSizeLimitBytes = fileSizeLimitMB * 1024 * 1024
      const fileUid = readUploadFileUid(rawFile)
      const previousFileList = fileListRef.current

      if (rawFile.size > fileSizeLimitBytes) {
        const error = new Error(`文件大小不能超过 ${fileSizeLimitMB}MB。`)
        void message.error(error.message)
        onError?.(error)
        return
      }

      replaceFileList((current) => {
        const uploadingItem: UploadFile = {
          uid: fileUid,
          name: rawFile.name,
          status: 'uploading',
        }
        const withoutCurrentFile = current.filter((item) => item.uid !== fileUid)
        return multipleMode ? [...withoutCurrentFile, uploadingItem].slice(0, maxCount) : [uploadingItem]
      })

      try {
        const uploadedUrl = await uploadFile(rawFile)
        if (!mountedRef.current) {
          return
        }
        if (!uploadedUrl) {
          throw new Error('上传结果缺少文件地址。')
        }

        const doneFile: UploadFile = {
          uid: fileUid,
          name: rawFile.name || readFileNameFromUrl(uploadedUrl),
          status: 'done',
          url: normalizeUploadUrl(uploadedUrl),
        }

        let committed = false
        const nextFileList = replaceFileList((current) => {
          if (!current.some((item) => item.uid === fileUid)) {
            return current
          }

          committed = true
          return multipleMode ? current.map((item) => (item.uid === fileUid ? doneFile : item)) : [doneFile]
        })
        if (committed) {
          emitChange(nextFileList)
          onSuccess?.({ url: uploadedUrl })
        }
      } catch (error) {
        if (!mountedRef.current) {
          return
        }
        const normalized = normalizeUploadError(error)
        let handled = false
        replaceFileList((current) => {
          if (!current.some((item) => item.uid === fileUid)) {
            return current
          }

          handled = true
          return multipleMode ? current.filter((item) => item.uid !== fileUid) : previousFileList
        })
        if (handled) {
          void message.error(normalized.message)
          onError?.(normalized)
        }
      }
    },
    [emitChange, fileSizeLimitMB, maxCount, multipleMode, replaceFileList, uploadFile]
  )

  const showUploadButton = fileList.length < maxCount

  return (
    <>
      <Upload
        {...restProps}
        accept={accept}
        className={classNames('ax-upload-form-item', className)}
        disabled={effectiveDisabled}
        fileList={fileList}
        listType={listType}
        maxCount={maxCount}
        showUploadList={mergedShowUploadList}
        customRequest={handleCustomRequest}
        onPreview={handlePreview}
        onRemove={handleRemove}
      >
        {showUploadButton ? (
          children ?? <FileUp aria-label={uploadText} color="currentColor" size={30} strokeWidth={1.5} />
        ) : null}
      </Upload>
      {tooltip ? <div className="mt-2 text-description">{tooltip}</div> : null}
      {previewImage ? (
        <Image
          alt="预览图片"
          styles={{ root: { display: 'none' } }}
          preview={{
            open: previewOpen,
            onOpenChange: (open) => setPreviewOpen(open),
            afterOpenChange: (visible) => {
              if (!visible) {
                setPreviewImage('')
              }
            },
          }}
          src={previewImage}
        />
      ) : null}
    </>
  )
}
