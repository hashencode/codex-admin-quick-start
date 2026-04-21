import React from 'react'
import { describe, expect, it } from '@rstest/core'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../../../infrastructure/auth/auth-context'
import { CampusManagementPage } from './campus-management-page'

void React

const renderAsAdmin = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <CampusManagementPage />
      </AuthProvider>
    </MemoryRouter>
  )

describe('CampusManagementPage Browser Mode', () => {
  it('should render key page skeleton in real browser runtime', async () => {
    renderAsAdmin()

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: '校区管理' })).toBeTruthy()
      expect(screen.getByPlaceholderText('请输入校区编码')).toBeTruthy()
      expect(screen.getByPlaceholderText('请输入校区名称')).toBeTruthy()
    })
  })

  it('should show error feedback when list request fails', async () => {
    renderAsAdmin()

    await waitFor(() => {
      expect(screen.getByText('校区列表加载失败')).toBeTruthy()
    })
  })
})
