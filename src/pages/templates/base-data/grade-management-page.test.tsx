import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, it } from '@rstest/core'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../../../infrastructure/auth/auth-context'
import { templateHandlers } from '../../../infrastructure/msw/handlers/template-handlers'
import { GradeManagementPage } from './grade-management-page'

void React

if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }),
  })
}

if (!window.ResizeObserver) {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  window.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver
}

const server = setupServer(...templateHandlers)

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' })
})

afterEach(() => {
  server.resetHandlers()
})

afterAll(() => {
  server.close()
})

const renderPage = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <GradeManagementPage />
      </AuthProvider>
    </MemoryRouter>
  )

describe('GradeManagementPage', () => {
  it('loads grade list and renders rows', async () => {
    renderPage()

    await waitFor(() => {
      expect(screen.getByText('2025级')).toBeTruthy()
      expect(screen.getByText('2024级')).toBeTruthy()
    })
  })

  it('does not re-query when changing filters until submit', async () => {
    let requestCount = 0
    server.use(
      http.get('*/api/v1/grades', () => {
        requestCount += 1
        return HttpResponse.json({
          code: 200,
          data: [
            {
              id: '11',
              campusId: '1',
              campusName: '主校区',
              academicYear: '2025',
              name: '2025级',
              status: 'ACTIVE',
              createdAt: '2026-04-10T10:00:00+08:00',
              updatedAt: '2026-04-10T10:00:00+08:00',
            },
          ],
          total: 1,
          timestamp: '2026-04-10T10:00:00+08:00',
        })
      })
    )

    renderPage()

    await waitFor(() => {
      expect(requestCount).toBe(1)
    })

    fireEvent.change(screen.getByPlaceholderText('请输入年级名称'), {
      target: { value: '2023级' },
    })

    await waitFor(() => {
      expect(requestCount).toBe(1)
    })

    fireEvent.click(screen.getByRole('button', { name: /查\s*询/ }))

    await waitFor(() => {
      expect(requestCount).toBe(2)
    })
  })

  it('opens add form page when clicking 新建年级', async () => {
    const originalOpen = window.open
    const mockCalls: unknown[][] = []
    window.open = ((...args: unknown[]) => {
      mockCalls.push(args)
      return null
    }) as typeof window.open

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('2025级')).toBeTruthy()
    })

    fireEvent.click(screen.getByRole('button', { name: /新建年级/ }))

    expect(mockCalls.length).toBe(1)
    expect(mockCalls[0]?.[0]).toBe('/dev/base-data/grade/form?mode=add')

    window.open = originalOpen
  })

  it('opens modify form page when clicking 编辑', async () => {
    const originalOpen = window.open
    const mockCalls: unknown[][] = []
    window.open = ((...args: unknown[]) => {
      mockCalls.push(args)
      return null
    }) as typeof window.open

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('2025级')).toBeTruthy()
    })

    fireEvent.click(screen.getAllByRole('button', { name: /编辑/ })[0] as HTMLElement)

    expect(mockCalls.length).toBe(1)
    expect(mockCalls[0]?.[0]).toBe('/dev/base-data/grade/form?mode=modify&id=11')

    window.open = originalOpen
  })

  it('shows error state when list request fails', async () => {
    server.use(
      http.get('*/api/v1/grades', () =>
        HttpResponse.json({ code: 500, data: null, message: '服务异常', timestamp: '2026-04-10T10:00:00+08:00' }, { status: 500 })
      )
    )

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('年级列表加载失败')).toBeTruthy()
      expect(screen.getByText('请求失败，请稍后重试。')).toBeTruthy()
    })
  })
})
