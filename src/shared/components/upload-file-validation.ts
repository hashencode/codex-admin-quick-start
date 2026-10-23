import type { UploadProps } from 'antd'

export const readAcceptTypes = (accept: UploadProps['accept']) => {
  const acceptFormat = typeof accept === 'string' ? accept : accept?.format
  return (
    acceptFormat
      ?.split(',')
      .map((item) => item.trim())
      .filter(Boolean) ?? []
  )
}

export const matchesAcceptedType = (file: File, accept: UploadProps['accept']) => {
  const acceptTypes = readAcceptTypes(accept).map((item) => item.toLowerCase())
  if (acceptTypes.length === 0) {
    return true
  }

  const fileName = file.name.toLowerCase()
  const mimeType = file.type.toLowerCase()
  return acceptTypes.some((item) => {
    if (item.startsWith('.')) {
      return fileName.endsWith(item)
    }
    if (item.endsWith('/*')) {
      return mimeType.startsWith(item.slice(0, -1))
    }
    return mimeType === item
  })
}

export const exceedsFileSize = (file: File, limitMB: number) => file.size > limitMB * 1024 * 1024
