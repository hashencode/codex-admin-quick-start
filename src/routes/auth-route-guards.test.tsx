import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from '@rstest/core'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AuthContext } from '../infrastructure/auth/auth-context'
import { RedirectIfAuthenticated, RequireAuth } from './auth-route-guards'

void React

const LocationProbe = () => {
  const location = useLocation()
  return <div>{JSON.stringify(location.state)}</div>
}

const renderWithAuth = (isAuthenticated: boolean, entry: string) =>
  render(
    <AuthContext.Provider
      value={{
        isAuthenticated,
        role: 'admin',
        displayName: '管理员',
        accountName: 'admin',
        setRole: () => undefined,
        setDisplayName: () => undefined,
        setAccountName: () => undefined,
        login: () => undefined,
        logout: () => undefined,
      }}
    >
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route
            path="/protected"
            element={
              <RequireAuth>
                <div>PROTECTED_PAGE</div>
              </RequireAuth>
            }
          />
          <Route
            path="/login"
            element={
              <RedirectIfAuthenticated>
                <>
                  <div>LOGIN_PAGE</div>
                  <LocationProbe />
                </>
              </RedirectIfAuthenticated>
            }
          />
          <Route path="/" element={<div>HOME_PAGE</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  )

describe('auth-route-guards', () => {
  it('redirects anonymous users to login when visiting protected route', () => {
    renderWithAuth(false, '/protected?tab=active#row-2')

    expect(screen.getByText('LOGIN_PAGE')).toBeTruthy()
    expect(screen.getByText('{"from":"/protected?tab=active#row-2"}')).toBeTruthy()
  })

  it('redirects authenticated users away from login', () => {
    renderWithAuth(true, '/login')

    expect(screen.getByText('HOME_PAGE')).toBeTruthy()
  })
})
