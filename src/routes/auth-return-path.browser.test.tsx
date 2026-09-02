import '../index.css'

import React from 'react'
import { page } from '@rstest/browser'
import { describe, expect, it } from '@rstest/core'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from '../infrastructure/auth/auth-context'
import { LoginPage } from '../pages/auth/login-page'
import { render, waitFor } from '../test/render-with-antd-app'
import { RequireAuth } from './auth-route-guards'

void React

const ProtectedProbe = () => {
  const location = useLocation()
  return <div>{`${location.pathname}${location.search}${location.hash}`}</div>
}

const fillAndSubmitAccountLogin = async () => {
  await page.getByPlaceholder('用户名').fill('alice')
  await page.getByPlaceholder('密码').fill('12345678')
  await page.getByRole('button', { name: '登 录' }).click()
}

describe('login return path Browser Mode', () => {
  it('returns to the complete protected location after login', async () => {
    window.localStorage.clear()
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/protected?tab=active#row-2']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/protected"
              element={
                <RequireAuth>
                  <ProtectedProbe />
                </RequireAuth>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    )

    await fillAndSubmitAccountLogin()

    await waitFor(() => {
      expect(document.body.textContent).toContain('/protected?tab=active#row-2')
    })
  })

  it('rejects a protocol-relative return target in browser navigation', async () => {
    window.localStorage.clear()
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={[{ pathname: '/login', state: { from: '//evil.example/path' } }]}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<ProtectedProbe />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    )

    await fillAndSubmitAccountLogin()

    await waitFor(() => {
      expect(document.body.textContent).toContain('/')
      expect(window.location.origin).not.toBe('https://evil.example')
    })
  })
})
