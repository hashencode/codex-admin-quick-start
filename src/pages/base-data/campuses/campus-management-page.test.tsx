import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, it } from '@rstest/core'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext } from '../../../infrastructure/auth/auth-context'
import { AuthProvider } from '../../../infrastructure/auth/auth-context'
import { templateHandlers } from '../../../infrastructure/msw/handlers/template-handlers'
import { CampusManagementPage } from './campus-management-page'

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
        <CampusManagementPage />
      </AuthProvider>
    </MemoryRouter>
  )

const renderPageWithViewerRole = () =>
  render(
    <MemoryRouter>
      <AuthContext.Provider
        value={{
          role: 'viewer',
          displayName: '访客',
          setRole: () => undefined,
          setDisplayName: () => undefined,
          logout: () => undefined,
        }}
      >
        <CampusManagementPage />
      </AuthContext.Provider>
    </MemoryRouter>
  )

describe('CampusManagementPage', () => {
  it('loads campus list and renders rows', async () => {
    renderPage()

    await waitFor(() => {
      expect(screen.getByText('主校区')).toBeTruthy()
      expect(screen.getByText('北校区')).toBeTruthy()
    })
  })

  it('does not re-query when changing filters until submit', async () => {
    let requestCount = 0
    server.use(
      http.get('*/api/v1/campuses', () => {
        requestCount += 1
        return HttpResponse.json({
          code: 200,
          data: [
            {
              id: '1',
              code: 'CAMPUS-001',
              name: '主校区',
              status: 'ACTIVE',
              leaderName: '王老师',
              phone: '13800000001',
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

    fireEvent.change(screen.getByPlaceholderText('请输入校区编码'), {
      target: { value: 'CAMPUS-999' },
    })

    await waitFor(() => {
      expect(requestCount).toBe(1)
    })

    fireEvent.click(screen.getByRole('button', { name: /查\s*询/ }))

    await waitFor(() => {
      expect(requestCount).toBe(2)
    })
  })

  it('opens add form page when clicking 新建校区', async () => {
    const originalOpen = window.open
    const mockCalls: unknown[][] = []
    window.open = ((...args: unknown[]) => {
      mockCalls.push(args)
      return null
    }) as typeof window.open

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('主校区')).toBeTruthy()
    })

    fireEvent.click(screen.getByRole('button', { name: /新建校区/ }))

    expect(mockCalls.length).toBe(1)
    expect(mockCalls[0]?.[0]).toBe('/base-data/campuses/form?mode=add')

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
      expect(screen.getByText('主校区')).toBeTruthy()
    })

    fireEvent.click(screen.getAllByRole('button', { name: /编辑/ })[0] as HTMLElement)

    expect(mockCalls.length).toBe(1)
    expect(mockCalls[0]?.[0]).toBe('/base-data/campuses/form?mode=modify&id=1')

    window.open = originalOpen
  })

  it('shows error state when list request fails', async () => {
    server.use(
      http.get('*/api/v1/campuses', () =>
        HttpResponse.json({ code: 500, data: null, message: '服务异常', timestamp: '2026-04-10T10:00:00+08:00' }, { status: 500 })
      )
    )

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('校区列表加载失败')).toBeTruthy()
      expect(screen.getByText('请求失败，请稍后重试。')).toBeTruthy()
    })
  })

  it('hides write actions for viewer role', async () => {
    renderPageWithViewerRole()

    await waitFor(() => {
      expect(screen.getByText('主校区')).toBeTruthy()
    })

    expect(screen.queryByRole('button', { name: /新建校区/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /编辑/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /删除/ })).toBeNull()
    expect(screen.getAllByRole('button', { name: /查看/ }).length).toBeGreaterThan(0)
  })
})
