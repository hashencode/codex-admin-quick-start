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

export type GradeStatus = 'ACTIVE' | 'INACTIVE'

export type GradeEntity = {
  id: number
  campusId: number
  academicYear: string
  name: string
  status: GradeStatus
}

export type GradeListFilters = {
  academicYear?: string
  name?: string
  status?: GradeStatus
}

export type GradeListResponse = {
  data: GradeEntity[]
  partial?: boolean
  partialMessage?: string
}

export type GradePayload = {
  campusId: number
  academicYear: string
  name: string
  status: GradeStatus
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

export const fetchGradeList = async (filters: GradeListFilters): Promise<GradeListResponse> => {
  const response = await apiClient.get<ApiEnvelope<GradeEntity[]>>('/api/v1/grades', {
    params: {
      academicYear: filters.academicYear,
      name: filters.name,
      status: filters.status,
    },
  })

  return {
    data: unwrapEnvelope(response.data),
  }
}

export const fetchGradeDetail = async (resourceKey: string): Promise<GradeEntity> => {
  const id = Number(resourceKey)
  if (Number.isNaN(id)) {
    const invalidResourceKeyError = Object.assign(new Error('年级标识无效'), {
      code: 'ROUTE_PARAM_INVALID' as const,
    })
    throw invalidResourceKeyError
  }

  const listResponse = await fetchGradeList({})
  const found = listResponse.data.find((item) => item.id === id)

  if (!found) {
    const notFoundError = Object.assign(new Error('记录不存在或已删除。'), {
      code: 'RESOURCE_NOT_FOUND' as const,
    })
    throw notFoundError
  }

  return found
}

export const createGrade = async (payload: GradePayload): Promise<GradeEntity> => {
  const response = await apiClient.post<ApiEnvelope<GradeEntity>>('/api/v1/grades', payload)
  return unwrapEnvelope(response.data)
}

export const updateGrade = async (id: number, payload: GradePayload): Promise<GradeEntity> => {
  const response = await apiClient.put<ApiEnvelope<GradeEntity>>(`/api/v1/grades/${id}`, payload)
  return unwrapEnvelope(response.data)
}

export const updateGradeStatus = async (id: number, status: GradeStatus): Promise<GradeEntity> => {
  const response = await apiClient.patch<ApiEnvelope<GradeEntity>>(`/api/v1/grades/${id}/status`, { status })
  return unwrapEnvelope(response.data)
}
