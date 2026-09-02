import axios, { AxiosError } from 'axios'

const NO_REQUEST_TIMEOUT_MS = 0

export const EXPORT_REQUEST_TIMEOUT_MS = NO_REQUEST_TIMEOUT_MS
export const UPLOAD_REQUEST_TIMEOUT_MS = NO_REQUEST_TIMEOUT_MS

export type ApiErrorCode =
  | 'QUERY_TIMEOUT'
  | 'QUERY_SERVER_ERROR'
  | 'RESOURCE_NOT_FOUND'
  | 'ROUTE_PARAM_INVALID'
  | 'ROUTE_PARAM_MISSING_ID'
  | 'UNKNOWN_ERROR'

export type ApiError = Error & {
  code: ApiErrorCode
  details?: unknown
  status?: number
  cause?: unknown
}

const API_ERROR_CODES: readonly ApiErrorCode[] = [
  'QUERY_TIMEOUT',
  'QUERY_SERVER_ERROR',
  'RESOURCE_NOT_FOUND',
  'ROUTE_PARAM_INVALID',
  'ROUTE_PARAM_MISSING_ID',
  'UNKNOWN_ERROR',
]

const parseApiErrorCode = (value: unknown): ApiErrorCode | undefined =>
  typeof value === 'string' && API_ERROR_CODES.includes(value as ApiErrorCode)
    ? (value as ApiErrorCode)
    : undefined

const isApiError = (error: unknown): error is ApiError =>
  error instanceof Error && parseApiErrorCode((error as Partial<ApiError>).code) !== undefined

const toApiError = ({
  message,
  code,
  status,
  details,
  cause,
}: {
  message: string
  code: ApiErrorCode
  status?: number
  details?: unknown
  cause?: unknown
}): ApiError => Object.assign(new Error(message), { code, status, details, cause })

export const resolveApiBaseUrl = (apiBase?: string): string => {
  return apiBase || '/'
}

export const normalizeApiError = (error: unknown): ApiError => {
  if (isApiError(error)) return error

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{
      message?: unknown
      errorCode?: unknown
      details?: unknown
      error?: { code?: unknown; details?: unknown; message?: unknown }
    }>
    const status = axiosError.response?.status
    const responseData = axiosError.response?.data
    const nestedError = responseData?.error
    const message =
      (typeof nestedError?.message === 'string' && nestedError.message.trim()
        ? nestedError.message
        : undefined) ??
      (typeof responseData?.message === 'string' && responseData.message.trim()
        ? responseData.message
        : undefined) ??
      axiosError.message ??
      '请求失败，请稍后重试。'
    const details = nestedError?.details ?? responseData?.details

    if (axiosError.code === 'ECONNABORTED') {
      return toApiError({ message, code: 'QUERY_TIMEOUT', status, details, cause: error })
    }

    if (status === 404) {
      return toApiError({ message, code: 'RESOURCE_NOT_FOUND', status, details, cause: error })
    }

    if (status && status >= 500) {
      return toApiError({ message, code: 'QUERY_SERVER_ERROR', status, details, cause: error })
    }

    const errorCode =
      parseApiErrorCode(responseData?.errorCode) ?? parseApiErrorCode(nestedError?.code)

    if (errorCode) {
      return toApiError({ message, code: errorCode, status, details, cause: error })
    }

    return toApiError({ message, code: 'UNKNOWN_ERROR', status, details, cause: error })
  }

  if (error instanceof Error) {
    const candidate = error as Error & { status?: number; details?: unknown }
    return toApiError({
      message: '请求失败，请稍后重试。',
      code: 'UNKNOWN_ERROR',
      status: candidate.status,
      details: candidate.details,
      cause: error,
    })
  }

  return toApiError({ message: '请求失败，请稍后重试。', code: 'UNKNOWN_ERROR', cause: error })
}

export const apiClient = axios.create({
  // Prefer env-driven API base; fallback to same-origin.
  baseURL: resolveApiBaseUrl(import.meta.env.PUBLIC_API_BASE),
  timeout: 30_000,
})

apiClient.interceptors.request.use((config) => {
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.timeout = UPLOAD_REQUEST_TIMEOUT_MS
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(normalizeApiError(error))
  }
)
