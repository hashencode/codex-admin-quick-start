import './upload-form-item.css'

import { App, Upload } from 'antd'
import classNames from 'classnames'
import type { UploadFile, UploadProps } from 'antd'
import type { RcFile } from 'antd/es/upload'
import Compressor from 'compressorjs'
import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'

import { UploadPresentation, UploadTrigger } from './upload-presentation'
import { exceedsFileSize, matchesAcceptedType, readAcceptTypes } from './upload-file-validation'

void React

export type UploadFormItemValue = string | string[]
export type UploadFormItemDisplayMode = 'auto' | 'card' | 'button'

export type UploadFormItemProps = Omit<
  UploadProps,
  'customRequest' | 'fileList' | 'onChange' | 'onPreview' | 'onRemove'
> &
  React.AriaAttributes & {
    value?: UploadFormItemValue
    onChange?: (value?: UploadFormItemValue) => void
    uploadFile: (file: File) => Promise<string>
    fileSizeLimitMB?: number
    readonly?: boolean
    tooltip?: React.ReactNode
    uploadText?: React.ReactNode
    displayMode?: UploadFormItemDisplayMode
  }

const DEFAULT_ACCEPT = '.jpg,.jpeg,.png'
const DEFAULT_FILE_SIZE_LIMIT_MB = 10
const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.gif', '.webp']
const IMAGE_MIME_TYPE_PATTERN = /^image\/(?:\*|[a-z0-9.+-]+)$/i
const COMPRESSED_IMAGE_EXTENSION_BY_MIME_TYPE: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
}
const COMPRESSIBLE_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
])

const LazyFilePreview = lazy(() =>
  import('./file-preview').then((module) => ({ default: module.FilePreview }))
)

const resolveCompressedFileName = (file: File, result: Blob) => {
  const resultName = result instanceof File && result.name ? result.name : file.name
  if (!result.type || result.type === file.type) {
    return resultName
  }

  const extension = COMPRESSED_IMAGE_EXTENSION_BY_MIME_TYPE[result.type]
  if (!extension) {
    return resultName
  }

  const baseName = resultName.replace(/\.[^./]+$/, '')
  return `${baseName || resultName}${extension}`
}

const compressImage = (file: RcFile): Promise<RcFile> => {
  if (!COMPRESSIBLE_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
    return Promise.resolve(file)
  }

  return new Promise((resolve, reject) => {
    new Compressor(file, {
      quality: 0.8,
      maxWidth: 1200,
      maxHeight: 3000,
      resize: 'contain',
      convertSize: 300 * 1024,
      success: (result) => {
        const compressedFile = new File([result], resolveCompressedFileName(file, result), {
          type: result.type || file.type,
          lastModified: file.lastModified,
        })
        resolve(Object.assign(compressedFile, { uid: file.uid }) as RcFile)
      },
      error: reject,
    })
  })
}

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

const readFileNameFromUrl = (url: string) => {
  const rawName = url.split(/[?#]/)[0]?.split('/').pop() || '已上传文件'

  try {
    return decodeURIComponent(rawName)
  } catch {
    return rawName
  }
}

const isImageAsset = (value: string) => {
  const lower = value.split(/[?#]/)[0]?.toLowerCase() ?? ''
  return IMAGE_EXTENSIONS.some((extension) => lower.endsWith(extension))
}

const isImageOnlyAccept = (accept: UploadProps['accept']) => {
  const acceptTypes = readAcceptTypes(accept).map((item) => item.toLowerCase())
  return (
    acceptTypes.length > 0 &&
    acceptTypes.every(
      (item) => IMAGE_EXTENSIONS.includes(item) || IMAGE_MIME_TYPE_PATTERN.test(item)
    )
  )
}

const toUploadFile = (url: string, hideImageName: boolean): UploadFile => {
  const normalizedUrl = normalizeUploadUrl(url)
  return {
    uid: normalizedUrl,
    name: hideImageName && isImageAsset(normalizedUrl) ? '' : readFileNameFromUrl(normalizedUrl),
    status: 'done',
    url: normalizedUrl,
  }
}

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

const toUploadValue = (
  fileList: UploadFile[],
  multipleMode: boolean
): UploadFormItemValue | undefined => {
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
  return (
    leftUrls.length === rightUrls.length &&
    leftUrls.every((item, index) => item === rightUrls[index])
  )
}

const normalizeUploadError = (error: unknown) => {
  return error instanceof Error ? error : new Error('上传失败，请稍后重试。')
}

const areUploadFileListsEqual = (left: UploadFile[], right: UploadFile[]) =>
  left.length === right.length &&
  left.every((item, index) => {
    const other = right[index]
    return (
      item.uid === other?.uid &&
      item.name === other.name &&
      item.status === other.status &&
      item.url === other.url
    )
  })

export const UploadFormItem = ({
  value,
  onChange,
  uploadFile,
  fileSizeLimitMB = DEFAULT_FILE_SIZE_LIMIT_MB,
  readonly = false,
  tooltip,
  uploadText,
  displayMode = 'auto',
  accept = DEFAULT_ACCEPT,
  maxCount = 1,
  listType,
  className,
  disabled,
  showUploadList,
  beforeUpload,
  children,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...restProps
}: UploadFormItemProps) => {
  const { message } = App.useApp()
  const validationErrorId = useId()
  const [validationError, setValidationError] = useState<string | null>(null)
  const feedbackBatchRef = useRef<{ files: RcFile[]; failed: boolean } | null>(null)
  const uploadDescription =
    [describedBy, validationError ? validationErrorId : undefined].filter(Boolean).join(' ') ||
    undefined
  const multipleMode = Boolean(restProps.multiple) || maxCount > 1
  const effectiveDisabled = readonly || disabled
  const valueUrls = useMemo(() => normalizeValueToUrls(value, multipleMode), [multipleMode, value])
  const hasImageValue = valueUrls.some(isImageAsset)
  const resolvedDisplayMode: Exclude<UploadFormItemDisplayMode, 'auto'> =
    displayMode !== 'auto'
      ? displayMode
      : listType
        ? listType === 'picture-card'
          ? 'card'
          : 'button'
        : hasImageValue || isImageOnlyAccept(accept)
          ? 'card'
          : 'button'
  const resolvedListType =
    displayMode === 'auto' && listType
      ? listType
      : resolvedDisplayMode === 'card'
        ? 'picture-card'
        : 'text'
  const [fileList, setFileList] = useState<UploadFile[]>(() =>
    valueUrls.map((url) => toUploadFile(url, resolvedDisplayMode === 'card'))
  )
  const fileListRef = useRef(fileList)
  const stableFileListRef = useRef(fileList)
  const lastEmittedValueRef = useRef<UploadFormItemValue | undefined>(value)
  const mountedRef = useRef(true)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewFile, setPreviewFile] = useState<UploadFile>()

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
    const valueFiles = valueUrls.map((url) => toUploadFile(url, resolvedDisplayMode === 'card'))
    const reflectsInternalChange = isSameUploadValue(
      value,
      lastEmittedValueRef.current,
      multipleMode
    )
    const pendingFiles = reflectsInternalChange
      ? fileListRef.current.filter((item) => item.status === 'uploading')
      : []
    const nextFileList = [
      ...valueFiles,
      ...pendingFiles.filter(
        (pendingFile) => !valueFiles.some((item) => item.uid === pendingFile.uid)
      ),
    ].slice(0, maxCount)
    if (!reflectsInternalChange) {
      stableFileListRef.current = valueFiles
    }
    replaceFileList((current) =>
      areUploadFileListsEqual(current, nextFileList) ? current : nextFileList
    )
  }, [maxCount, multipleMode, replaceFileList, resolvedDisplayMode, value, valueUrls])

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

    setPreviewFile({
      ...file,
      url: normalizeUploadUrl(file.url),
    })
    setPreviewOpen(true)
  }, [])

  const handleRemove = useCallback<NonNullable<UploadProps['onRemove']>>(
    (target) => {
      if (effectiveDisabled) {
        return false
      }

      const nextFileList = replaceFileList((current) =>
        current.filter((item) => item.uid !== target.uid)
      )
      stableFileListRef.current = nextFileList.filter((item) => item.status !== 'uploading')
      emitChange(nextFileList)
      return true
    },
    [effectiveDisabled, emitChange, replaceFileList]
  )

  const handleCustomRequest = useCallback<NonNullable<UploadProps['customRequest']>>(
    async ({ file, onError, onSuccess }) => {
      const rawFile = file as File & { uid?: string }
      const fileUid = readUploadFileUid(rawFile)
      const previousStableFileList = stableFileListRef.current

      if (exceedsFileSize(rawFile, fileSizeLimitMB)) {
        const error = new Error(`文件大小不能超过 ${fileSizeLimitMB}MB。`)
        setValidationError(error.message)
        onError?.(error)
        return
      }

      const uploadingFileList = replaceFileList((current) => {
        const uploadingItem: UploadFile = {
          uid: fileUid,
          name: rawFile.name,
          status: 'uploading',
        }
        const withoutCurrentFile = current.filter((item) => item.uid !== fileUid)
        return multipleMode
          ? [...withoutCurrentFile, uploadingItem].slice(0, maxCount)
          : [uploadingItem]
      })
      if (!multipleMode) {
        emitChange(uploadingFileList)
      }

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
          name:
            resolvedDisplayMode === 'card' && rawFile.type.startsWith('image/')
              ? ''
              : rawFile.name || readFileNameFromUrl(uploadedUrl),
          status: 'done',
          url: normalizeUploadUrl(uploadedUrl),
        }

        let committed = false
        const nextFileList = replaceFileList((current) => {
          if (!current.some((item) => item.uid === fileUid)) {
            return current
          }

          committed = true
          return multipleMode
            ? current.map((item) => (item.uid === fileUid ? doneFile : item))
            : [doneFile]
        })
        if (committed) {
          stableFileListRef.current = nextFileList.filter((item) => item.status !== 'uploading')
          emitChange(nextFileList)
          onSuccess?.({ url: uploadedUrl })
        }
      } catch (error) {
        if (!mountedRef.current) {
          return
        }
        const normalized = normalizeUploadError(error)
        let restored = false
        const restoredFileList = replaceFileList((current) => {
          if (!current.some((item) => item.uid === fileUid)) {
            return current
          }

          restored = true
          return multipleMode
            ? current.filter((item) => item.uid !== fileUid)
            : previousStableFileList
        })
        if (restored) {
          if (!multipleMode) {
            stableFileListRef.current = previousStableFileList
            emitChange(restoredFileList)
          }
          void message.error(normalized.message)
          onError?.(normalized)
        }
      }
    },
    [
      emitChange,
      fileSizeLimitMB,
      maxCount,
      message,
      multipleMode,
      replaceFileList,
      resolvedDisplayMode,
      uploadFile,
    ]
  )

  const uploadLimitReached = fileList.length >= maxCount
  const usesDefaultTrigger = children === undefined || children === null
  const shouldShowTrigger =
    !uploadLimitReached || (resolvedDisplayMode === 'button' && usesDefaultTrigger)
  const acceptedTypeText = readAcceptTypes(accept).join('、')
  const defaultButtonTooltip = acceptedTypeText
    ? `支持上传 ${acceptedTypeText} 格式，单个文件大小不超过 ${fileSizeLimitMB}MB`
    : `单个文件大小不超过 ${fileSizeLimitMB}MB`
  const helperText =
    tooltip !== undefined
      ? tooltip
      : resolvedDisplayMode === 'button'
        ? defaultButtonTooltip
        : undefined
  const defaultTrigger = (
    <UploadTrigger
      displayMode={resolvedDisplayMode}
      disabled={effectiveDisabled || uploadLimitReached}
      describedBy={uploadDescription}
      text={uploadLimitReached ? `最多上传${maxCount}个文件` : uploadText}
    />
  )

  return (
    <>
      <UploadPresentation
        displayMode={resolvedDisplayMode}
        error={validationError}
        errorId={validationErrorId}
        helperText={helperText}
        uploadProps={{
          ...restProps,
          'aria-invalid': validationError ? true : invalid,
          'aria-describedby': uploadDescription,
          accept,
          className: classNames(
            'ax-upload-form-item',
            `ax-upload-form-item--${resolvedDisplayMode}`,
            className
          ),
          disabled: effectiveDisabled,
          fileList,
          listType: resolvedListType,
          maxCount,
          showUploadList: mergedShowUploadList,
          beforeUpload: async (file, selectedFiles) => {
            const previousFeedbackBatch = feedbackBatchRef.current
            const feedbackBatch =
              previousFeedbackBatch && previousFeedbackBatch.files === selectedFiles
                ? previousFeedbackBatch
                : { files: selectedFiles, failed: false }
            feedbackBatchRef.current = feedbackBatch
            const reportValidationError = (issue: string) => {
              feedbackBatch.failed = true
              if (feedbackBatchRef.current === feedbackBatch) setValidationError(issue)
            }
            let candidateFile = file
            if (beforeUpload) {
              try {
                const externalResult = await beforeUpload(file, selectedFiles)
                if (externalResult === false || externalResult === Upload.LIST_IGNORE) {
                  return externalResult
                }
                if (externalResult instanceof File) {
                  candidateFile = Object.assign(externalResult, { uid: file.uid }) as RcFile
                } else if (externalResult instanceof Blob) {
                  const transformedBlob = new File([externalResult], file.name, {
                    type: externalResult.type || file.type,
                    lastModified: file.lastModified,
                  })
                  candidateFile = Object.assign(transformedBlob, { uid: file.uid }) as RcFile
                }
              } catch {
                return false
              }
            }
            if (!matchesAcceptedType(candidateFile, accept)) {
              const acceptedTypes = readAcceptTypes(accept).join('、')
              reportValidationError(`文件格式不支持，请上传 ${acceptedTypes} 格式的文件。`)
              return Upload.LIST_IGNORE
            }
            try {
              const nextFile = await compressImage(candidateFile)
              if (exceedsFileSize(nextFile, fileSizeLimitMB)) {
                reportValidationError(`文件大小不能超过 ${fileSizeLimitMB}MB。`)
                return false
              }
              if (feedbackBatchRef.current === feedbackBatch && !feedbackBatch.failed) {
                setValidationError(null)
              }
              return nextFile
            } catch {
              reportValidationError('图片压缩失败，请重新选择文件。')
              return false
            }
          },
          customRequest: handleCustomRequest,
          onPreview: handlePreview,
          onRemove: handleRemove,
        }}
      >
        {shouldShowTrigger ? (children ?? defaultTrigger) : null}
      </UploadPresentation>
      {previewFile?.url ? (
        <Suspense fallback={null}>
          <LazyFilePreview
            title="文件预览"
            source={previewFile.url}
            fileName={previewFile.name}
            contentType={previewFile.type}
            trigger={null}
            open={previewOpen}
            onOpenChange={(open) => {
              setPreviewOpen(open)
              if (!open) {
                setPreviewFile(undefined)
              }
            }}
          />
        </Suspense>
      ) : null}
    </>
  )
}
