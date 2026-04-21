import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, it } from '@rstest/core'
import { setupServer } from 'msw/node'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext } from '../../../infrastructure/auth/auth-context'
import { AuthProvider } from '../../../infrastructure/auth/auth-context'
import { templateHandlers } from '../../../infrastructure/msw/handlers/template-handlers'
import { CampusFormPage } from './campus-form-page'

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

const renderPage = (entry: string) =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <AuthProvider>
        <Routes>
          <Route path="/base-data/campuses/form" element={<CampusFormPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  )

const renderPageAsViewer = (entry: string) =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <AuthContext.Provider
        value={{
          role: 'viewer',
          displayName: '访客',
          setRole: () => undefined,
          setDisplayName: () => undefined,
          logout: () => undefined,
        }}
      >
        <Routes>
          <Route path="/base-data/campuses/form" element={<CampusFormPage />} />
          <Route path="/template/exception/403" element={<div>403 forbidden</div>} />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>
  )

describe('CampusFormPage', () => {
  it('renders configured form fields in add mode', async () => {
    renderPage('/base-data/campuses/form?mode=add')

    await waitFor(() => {
      expect(screen.getByText('校区编码')).toBeTruthy()
      expect(screen.getByText('校区名称')).toBeTruthy()
      expect(screen.getByText('校区状态')).toBeTruthy()
      expect(screen.getByText('负责人')).toBeTruthy()
      expect(screen.getByText('联系电话')).toBeTruthy()
      expect(screen.getByRole('button', { name: /保\s*存/ })).toBeTruthy()
    })
  })

  it('shows route error state when mode is invalid', async () => {
    renderPage('/base-data/campuses/form?mode=invalid')

    await waitFor(() => {
      expect(screen.getByText('路由参数错误')).toBeTruthy()
      expect(screen.getByText('mode 参数非法，仅支持 add / modify / readonly。')).toBeTruthy()
    })
  })

  it('redirects viewer to 403 for add mode', async () => {
    renderPageAsViewer('/base-data/campuses/form?mode=add')

    await waitFor(() => {
      expect(screen.getByText('403 forbidden')).toBeTruthy()
    })
  })
})
