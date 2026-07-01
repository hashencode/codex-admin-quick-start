import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, beforeEach } from '@rstest/core'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext } from '../../infrastructure/auth/auth-context'
import { ThemeProvider } from '../contexts/theme-context'
import { AppShell } from './app-shell'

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

const renderShell = (options?: { onLogout?: () => void }) => {
  const onLogout = options?.onLogout ?? (() => undefined)

  return render(
    <AuthContext.Provider
      value={{
        isAuthenticated: true,
        role: 'admin',
        displayName: 'Alice Admin',
        setRole: () => undefined,
        setDisplayName: () => undefined,
        login: () => undefined,
        logout: onLogout,
      }}
    >
      <ThemeProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<AppShell routes={[]} />}>
              <Route index element={<div>首页内容</div>} />
            </Route>
            <Route path="/login" element={<div>登录页</div>} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    </AuthContext.Provider>
  )
}

describe('AppShell', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('shows the display name next to the avatar and groups preference menu items', async () => {
    renderShell()

    expect(screen.getByText('Alice Admin')).toBeTruthy()

    fireEvent.click(screen.getByText('Alice Admin'))

    await waitFor(() => {
      expect(screen.getByText('色彩模式')).toBeTruthy()
      expect(screen.getByText('表单对齐')).toBeTruthy()
      expect(screen.queryByText('搜索偏好')).toBeNull()
    })
  })

  it('logs out from the user dropdown', async () => {
    let logoutCalled = false
    renderShell({
      onLogout: () => {
        logoutCalled = true
      },
    })

    fireEvent.click(screen.getByText('Alice Admin'))

    await waitFor(() => {
      expect(screen.getByText('退出登录')).toBeTruthy()
    })

    fireEvent.click(screen.getByText('退出登录'))

    await waitFor(() => {
      expect(logoutCalled).toBe(true)
      expect(screen.getByText('登录页')).toBeTruthy()
    })
  })
})
