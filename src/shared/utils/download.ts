type BlobDownloadHeaders =
  | Headers
  | {
      get?: (name: string) => unknown
      [key: string]: unknown
    }
  | undefined

type BlobDownloadResponse = {
  data: Blob
  headers?: BlobDownloadHeaders
}

class BlobDownloadContentError extends Error {}

export type DownloadBlobResult =
  | {
      method: 'blob'
      fileName: string
    }
  | {
      method: 'fallback'
      fallbackUrl: string
      error: unknown
    }

export type DownloadBlobOptions<TResponse extends BlobDownloadResponse = BlobDownloadResponse> = {
  request: () => Promise<TResponse>
  fallbackFileName: string
  fallbackUrl?: string
  fallbackWindowTarget?: string
  fallbackWindowFeatures?: string
}

export const toBlobFileName = (disposition: string | undefined, fallback: string): string => {
  if (!disposition) {
    return fallback
  }

  const utf8 = disposition.match(/filename\*=UTF-8''([^;]+)/)
  if (utf8?.[1]) {
    return decodeURIComponent(utf8[1])
  }

  const plain = disposition.match(/filename="?([^";]+)"?/)?.[1]
  if (!plain) {
    return fallback
  }

  try {
    return decodeURIComponent(plain)
  } catch {
    return plain
  }
}

export const saveBlob = (blob: Blob, fileName: string) => {
  const url = window.URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.URL.revokeObjectURL(url)
}

const readHeader = (headers: BlobDownloadHeaders, name: string): string | undefined => {
  if (!headers) {
    return undefined
  }

  const getter = headers.get
  if (typeof getter === 'function') {
    const value = getter.call(headers, name) ?? getter.call(headers, name.toLowerCase())
    return typeof value === 'string' ? value : undefined
  }

  const lowerName = name.toLowerCase()
  const entry = Object.entries(headers).find(([key]) => key.toLowerCase() === lowerName)
  const value = entry?.[1]
  return typeof value === 'string' ? value : undefined
}

const isJsonContentType = (contentType: string | undefined) => /\bjson\b/i.test(contentType || '')

const isJsonBlob = (blob: Blob, contentType?: string) =>
  isJsonContentType(blob.type) || isJsonContentType(contentType)

const toBlobErrorMessage = async (blob: Blob): Promise<string> => {
  const fallback = '下载失败，请稍后重试。'

  try {
    const text = await blob.text()
    const payload = JSON.parse(text) as { message?: unknown; msg?: unknown }
    const message = payload.message ?? payload.msg
    return typeof message === 'string' && message.trim() ? message : fallback
  } catch {
    return fallback
  }
}

const openFallbackWindow = (
  url: string,
  target: string,
  features: string
) => {
  window.open(url, target, features)
}

export const buildDownloadUrl = (
  url: string,
  params?: Record<string, unknown>
) => {
  const isAbsoluteUrl = /^[a-z][a-z\d+.-]*:\/\//i.test(url)
  const parsed = new URL(url, window.location.origin)

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return
    }

    parsed.searchParams.set(key, String(value))
  })

  return isAbsoluteUrl
    ? parsed.toString()
    : `${parsed.pathname}${parsed.search}${parsed.hash}`
}

export const downloadBlob = async <TResponse extends BlobDownloadResponse>({
  request,
  fallbackFileName,
  fallbackUrl,
  fallbackWindowTarget = '_blank',
  fallbackWindowFeatures = 'noopener,noreferrer',
}: DownloadBlobOptions<TResponse>): Promise<DownloadBlobResult> => {
  try {
    const response = await request()
    const contentType = readHeader(response.headers, 'content-type')

    if (isJsonBlob(response.data, contentType)) {
      throw new BlobDownloadContentError(await toBlobErrorMessage(response.data))
    }

    const fileName = toBlobFileName(
      readHeader(response.headers, 'content-disposition'),
      fallbackFileName
    )
    saveBlob(response.data, fileName)

    return {
      method: 'blob',
      fileName,
    }
  } catch (error) {
    if (error instanceof BlobDownloadContentError) {
      throw error
    }

    if (!fallbackUrl) {
      throw error
    }

    openFallbackWindow(fallbackUrl, fallbackWindowTarget, fallbackWindowFeatures)
    return {
      method: 'fallback',
      fallbackUrl,
      error,
    }
  }
}
