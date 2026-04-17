import { apiClient } from '../../../infrastructure/http/api-client'

export type ApiEnvelope<T> = {
  code: number
  data: T
  message: string
  timestamp: string
}

export type CampusStatus = 'ACTIVE' | 'INACTIVE'

export type CampusEntity = {
  id: number
  code: string
  name: string
  status: CampusStatus
  leaderName?: string
  phone?: string
}

export type CampusListFilters = {
  code?: string
  name?: string
  status?: CampusStatus
}

export type CampusListResponse = {
  data: CampusEntity[]
  partial?: boolean
  partialMessage?: string
}

export type CampusPayload = {
  code: string
  name: string
  status: CampusStatus
  leaderName?: string
  phone?: string
}

const unwrapEnvelope = <T>(envelope: ApiEnvelope<T>): T => {
  if (envelope.code !== 200) {
    throw new Error(envelope.message || '请求失败，请稍后重试。')
  }

  return envelope.data
}

export const fetchCampusList = async (filters: CampusListFilters): Promise<CampusListResponse> => {
  const response = await apiClient.get<ApiEnvelope<CampusEntity[]>>('/api/v1/campuses', {
    params: {
      code: filters.code,
      name: filters.name,
      status: filters.status,
    },
  })

  return {
    data: unwrapEnvelope(response.data),
  }
}

export const fetchCampusDetail = async (resourceKey: string): Promise<CampusEntity> => {
  const id = Number(resourceKey)
  if (Number.isNaN(id)) {
    const invalidResourceKeyError = Object.assign(new Error('校区标识无效'), {
      code: 'ROUTE_PARAM_INVALID' as const,
    })
    throw invalidResourceKeyError
  }

  const listResponse = await fetchCampusList({})
  const found = listResponse.data.find((item) => item.id === id)

  if (!found) {
    const notFoundError = Object.assign(new Error('记录不存在或已删除。'), {
      code: 'RESOURCE_NOT_FOUND' as const,
    })
    throw notFoundError
  }

  return found
}

export const createCampus = async (payload: CampusPayload): Promise<CampusEntity> => {
  const response = await apiClient.post<ApiEnvelope<CampusEntity>>('/api/v1/campuses', payload)
  return unwrapEnvelope(response.data)
}

export const updateCampus = async (id: number, payload: CampusPayload): Promise<CampusEntity> => {
  const response = await apiClient.put<ApiEnvelope<CampusEntity>>(`/api/v1/campuses/${id}`, payload)
  return unwrapEnvelope(response.data)
}

export const updateCampusStatus = async (id: number, status: CampusStatus): Promise<CampusEntity> => {
  const response = await apiClient.patch<ApiEnvelope<CampusEntity>>(`/api/v1/campuses/${id}/status`, { status })
  return unwrapEnvelope(response.data)
}
