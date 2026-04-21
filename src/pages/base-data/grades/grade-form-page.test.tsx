import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, it } from '@rstest/core'
import { setupServer } from 'msw/node'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../../../infrastructure/auth/auth-context'
import { templateHandlers } from '../../../infrastructure/msw/handlers/template-handlers'
import { GradeFormPage } from './grade-form-page'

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
          <Route path="/dev/base-data/grade/form" element={<GradeFormPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  )

describe('GradeFormPage', () => {
  it('renders configured form fields in add mode', async () => {
    renderPage('/dev/base-data/grade/form?mode=add')

    await waitFor(() => {
      expect(screen.getByText('学年')).toBeTruthy()
      expect(screen.getByText('年级名称')).toBeTruthy()
      expect(screen.getByText('年级状态')).toBeTruthy()
      expect(screen.getByRole('button', { name: /保\s*存/ })).toBeTruthy()
      expect(screen.getByRole('button', { name: /重\s*置/ })).toBeTruthy()
    })
  })

  it('shows route error state when mode is invalid', async () => {
    renderPage('/dev/base-data/grade/form?mode=invalid')

    await waitFor(() => {
      expect(screen.getByText('路由参数错误')).toBeTruthy()
      expect(screen.getByText('mode 参数非法，仅支持 add / modify / readonly。')).toBeTruthy()
    })
  })

  it('hides submit actions in readonly mode', async () => {
    renderPage('/dev/base-data/grade/form?mode=readonly&id=11')

    await waitFor(() => {
      expect(screen.getByText('年级名称')).toBeTruthy()
    })

    expect(screen.queryByRole('button', { name: /保\s*存/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /重\s*置/ })).toBeNull()
  })
})
