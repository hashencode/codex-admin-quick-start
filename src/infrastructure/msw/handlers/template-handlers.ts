import { delay, http, HttpResponse } from 'msw'
import { templateFormData, templateRuleData } from './template-data'
import type { FormEntity, FormPayload } from '../../../pages/templates/form/api'
import type {
  CampusEntity,
  CampusPayload,
  CampusStatus,
  GradeEntity,
  GradePayload,
  GradeStatus,
} from '../../../pages/templates/base-data/api'

const getScenario = (request: Request): 'success' | 'empty' | 'error' | 'timeout' | 'partial' => {
  const url = new URL(request.url)
  const scenario =
    request.headers.get('x-template-scenario') ?? url.searchParams.get('__scenario') ?? 'success'

  if (scenario === 'empty' || scenario === 'error' || scenario === 'timeout' || scenario === 'partial') {
    return scenario
  }

  return 'success'
}

const withScenario = async (request: Request) => {
  const scenario = getScenario(request)

  if (scenario === 'timeout') {
    await delay(6000)
  }

  if (scenario === 'error') {
    return HttpResponse.json(
      {
        errorCode: 'QUERY_SERVER_ERROR',
        message: '模板接口模拟异常，请稍后重试。',
      },
      {
        status: 500,
      }
    )
  }

  return null
}

const detailMap = ['timeout', 'invalid-param', 'permission-denied', 'upstream-unavailable'] as const
const resolveStatusDetail = (key: string) => detailMap[Number(key) % detailMap.length]
const templateCampusData: CampusEntity[] = [
  {
    id: 1,
    code: 'MAIN',
    name: '主校区',
    status: 'ACTIVE',
    leaderName: '张老师',
    phone: '010-88888888',
  },
  {
    id: 2,
    code: 'NORTH',
    name: '北校区',
    status: 'ACTIVE',
    leaderName: '李老师',
    phone: '010-66666666',
  },
]

const templateGradeData: GradeEntity[] = [
  {
    id: 11,
    campusId: 1,
    academicYear: '2025',
    name: '2025级',
    status: 'ACTIVE',
  },
  {
    id: 12,
    campusId: 1,
    academicYear: '2024',
    name: '2024级',
    status: 'INACTIVE',
  },
]

export const templateHandlers = [
  http.get('*/api/template/rules', async ({ request }) => {
    const scenarioResponse = await withScenario(request)

    if (scenarioResponse) {
      return scenarioResponse
    }

    const scenario = getScenario(request)
    const url = new URL(request.url)
    const name = url.searchParams.get('name')?.trim().toLowerCase()
    const status = url.searchParams.get('status')
    const statusDetail = url.searchParams.get('statusDetail')
    const updatedAt = url.searchParams.get('updatedAt')

    let data = templateRuleData.filter((item) => {
      if (name && !item.name.toLowerCase().includes(name)) {
        return false
      }

      if (status !== null && status !== '' && item.status !== Number(status)) {
        return false
      }

      if (statusDetail && resolveStatusDetail(item.key) !== statusDetail) {
        return false
      }

      if (updatedAt && !item.updatedAt.startsWith(updatedAt)) {
        return false
      }

      return true
    })

    if (scenario === 'empty') {
      data = []
    }

    if (scenario === 'partial') {
      return HttpResponse.json({
        data: data.slice(0, Math.max(1, Math.floor(data.length / 2))),
        partial: true,
        partialMessage: '当前仅返回部分结果，请检查网络后重试。',
      })
    }

    return HttpResponse.json({ data })
  }),

  http.get('*/api/template/forms/:resourceKey', async ({ request, params }) => {
    const scenarioResponse = await withScenario(request)

    if (scenarioResponse) {
      return scenarioResponse
    }

    const scenario = getScenario(request)

    if (scenario === 'empty') {
      return HttpResponse.json({
        errorCode: 'RESOURCE_NOT_FOUND',
        message: '该记录不存在或已删除。',
      }, { status: 404 })
    }

    const resourceKey = String(params.resourceKey)
    const found = templateFormData.find((item) => item.resourceKey === resourceKey)

    if (!found) {
      return HttpResponse.json(
        {
          errorCode: 'RESOURCE_NOT_FOUND',
          message: '该记录不存在或已删除。',
        },
        {
          status: 404,
        }
      )
    }

    return HttpResponse.json({ data: found })
  }),

  http.post('*/api/template/forms', async ({ request }) => {
    const scenarioResponse = await withScenario(request)

    if (scenarioResponse) {
      return scenarioResponse
    }

    const payload = (await request.json()) as FormPayload
    const resourceKey = String(templateFormData.length + 1)
    const entity: FormEntity = {
      ...payload,
      resourceKey,
    }

    templateFormData.push(entity)

    return HttpResponse.json({ data: entity })
  }),

  http.put('*/api/template/forms/:resourceKey', async ({ request, params }) => {
    const scenarioResponse = await withScenario(request)

    if (scenarioResponse) {
      return scenarioResponse
    }

    const payload = (await request.json()) as FormPayload
    const resourceKey = String(params.resourceKey)
    const targetIndex = templateFormData.findIndex((item) => item.resourceKey === resourceKey)

    if (targetIndex < 0) {
      return HttpResponse.json(
        {
          errorCode: 'RESOURCE_NOT_FOUND',
          message: '该记录不存在或已删除。',
        },
        {
          status: 404,
        }
      )
    }

    const next = {
      ...payload,
      resourceKey,
    }

    templateFormData[targetIndex] = next

    return HttpResponse.json({ data: next })
  }),
  http.get('*/api/v1/campuses', async ({ request }) => {
    const scenarioResponse = await withScenario(request)

    if (scenarioResponse) {
      return scenarioResponse
    }

    const scenario = getScenario(request)
    const url = new URL(request.url)
    const code = url.searchParams.get('code')?.trim().toLowerCase()
    const name = url.searchParams.get('name')?.trim().toLowerCase()
    const status = url.searchParams.get('status')

    let data = templateCampusData.filter((item) => {
      if (code && !item.code.toLowerCase().includes(code)) {
        return false
      }

      if (name && !item.name.toLowerCase().includes(name)) {
        return false
      }

      if (status && item.status !== status) {
        return false
      }

      return true
    })

    if (scenario === 'empty') {
      data = []
    }

    return HttpResponse.json({
      code: 200,
      data,
      message: 'OK',
      timestamp: new Date().toISOString(),
    })
  }),
  http.post('*/api/v1/campuses', async ({ request }) => {
    const scenarioResponse = await withScenario(request)

    if (scenarioResponse) {
      return scenarioResponse
    }

    const payload = (await request.json()) as CampusPayload
    const nextCampus: CampusEntity = {
      ...payload,
      id: templateCampusData.length + 1,
    }
    templateCampusData.push(nextCampus)

    return HttpResponse.json({
      code: 200,
      data: nextCampus,
      message: 'OK',
      timestamp: new Date().toISOString(),
    })
  }),
  http.put('*/api/v1/campuses/:id', async ({ request, params }) => {
    const scenarioResponse = await withScenario(request)

    if (scenarioResponse) {
      return scenarioResponse
    }

    const payload = (await request.json()) as CampusPayload
    const id = Number(params.id)
    const targetIndex = templateCampusData.findIndex((item) => item.id === id)

    if (targetIndex < 0) {
      return HttpResponse.json(
        {
          code: 404,
          data: null,
          message: '校区不存在',
          timestamp: new Date().toISOString(),
        },
        { status: 404 }
      )
    }

    const nextCampus: CampusEntity = {
      ...templateCampusData[targetIndex],
      ...payload,
      id,
    }
    templateCampusData[targetIndex] = nextCampus

    return HttpResponse.json({
      code: 200,
      data: nextCampus,
      message: 'OK',
      timestamp: new Date().toISOString(),
    })
  }),
  http.patch('*/api/v1/campuses/:id/status', async ({ request, params }) => {
    const scenarioResponse = await withScenario(request)

    if (scenarioResponse) {
      return scenarioResponse
    }

    const payload = (await request.json()) as { status?: CampusStatus }
    const id = Number(params.id)
    const targetIndex = templateCampusData.findIndex((item) => item.id === id)

    if (targetIndex < 0) {
      return HttpResponse.json(
        {
          code: 404,
          data: null,
          message: '校区不存在',
          timestamp: new Date().toISOString(),
        },
        { status: 404 }
      )
    }

    const nextStatus = payload.status ?? 'INACTIVE'
    const nextCampus: CampusEntity = {
      ...templateCampusData[targetIndex],
      status: nextStatus,
    }
    templateCampusData[targetIndex] = nextCampus

    return HttpResponse.json({
      code: 200,
      data: nextCampus,
      message: 'OK',
      timestamp: new Date().toISOString(),
    })
  }),
  http.get('*/api/v1/grades', async ({ request }) => {
    const scenarioResponse = await withScenario(request)

    if (scenarioResponse) {
      return scenarioResponse
    }

    const scenario = getScenario(request)
    const url = new URL(request.url)
    const academicYear = url.searchParams.get('academicYear')?.trim()
    const name = url.searchParams.get('name')?.trim().toLowerCase()
    const status = url.searchParams.get('status')

    let data = templateGradeData.filter((item) => {
      if (academicYear && item.academicYear !== academicYear) {
        return false
      }

      if (name && !item.name.toLowerCase().includes(name)) {
        return false
      }

      if (status && item.status !== status) {
        return false
      }

      return true
    })

    if (scenario === 'empty') {
      data = []
    }

    return HttpResponse.json({
      code: 200,
      data,
      message: 'OK',
      timestamp: new Date().toISOString(),
    })
  }),
  http.post('*/api/v1/grades', async ({ request }) => {
    const scenarioResponse = await withScenario(request)

    if (scenarioResponse) {
      return scenarioResponse
    }

    const payload = (await request.json()) as GradePayload
    const nextGrade: GradeEntity = {
      ...payload,
      id: Math.max(0, ...templateGradeData.map((item) => item.id)) + 1,
    }

    templateGradeData.push(nextGrade)

    return HttpResponse.json({
      code: 200,
      data: nextGrade,
      message: 'OK',
      timestamp: new Date().toISOString(),
    })
  }),
  http.put('*/api/v1/grades/:id', async ({ request, params }) => {
    const scenarioResponse = await withScenario(request)

    if (scenarioResponse) {
      return scenarioResponse
    }

    const payload = (await request.json()) as GradePayload
    const id = Number(params.id)
    const targetIndex = templateGradeData.findIndex((item) => item.id === id)

    if (targetIndex < 0) {
      return HttpResponse.json(
        {
          code: 404,
          data: null,
          message: '年级不存在',
          timestamp: new Date().toISOString(),
        },
        { status: 404 }
      )
    }

    const nextGrade: GradeEntity = {
      ...templateGradeData[targetIndex],
      ...payload,
      id,
    }
    templateGradeData[targetIndex] = nextGrade

    return HttpResponse.json({
      code: 200,
      data: nextGrade,
      message: 'OK',
      timestamp: new Date().toISOString(),
    })
  }),
  http.patch('*/api/v1/grades/:id/status', async ({ request, params }) => {
    const scenarioResponse = await withScenario(request)

    if (scenarioResponse) {
      return scenarioResponse
    }

    const payload = (await request.json()) as { status?: GradeStatus }
    const id = Number(params.id)
    const targetIndex = templateGradeData.findIndex((item) => item.id === id)

    if (targetIndex < 0) {
      return HttpResponse.json(
        {
          code: 404,
          data: null,
          message: '年级不存在',
          timestamp: new Date().toISOString(),
        },
        { status: 404 }
      )
    }

    const nextStatus = payload.status ?? 'INACTIVE'
    const nextGrade: GradeEntity = {
      ...templateGradeData[targetIndex],
      status: nextStatus,
    }
    templateGradeData[targetIndex] = nextGrade

    return HttpResponse.json({
      code: 200,
      data: nextGrade,
      message: 'OK',
      timestamp: new Date().toISOString(),
    })
  }),
]
