import '../index.css'

import React from 'react'
import { page } from '@rstest/browser'
import { describe, expect, it } from '@rstest/core'
import { render } from '@testing-library/react'
import { AuthProvider } from '../infrastructure/auth/auth-context'
import { ThemeProvider, THEME_STORAGE_KEY } from '../shared/contexts/theme-context'
import { AppRouter } from '.'
import { router } from './router'

void React

describe('Ant App feedback context', () => {
  it('renders production feedback through the dark-themed root App context', async () => {
    window.localStorage.clear()
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    await router.navigate('/login')

    render(
      <ThemeProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </ThemeProvider>
    )

    await page.getByRole('tab', { name: '手机号登录' }).click()
    await page.getByPlaceholder('手机号').fill('13800138000')
    await page.getByRole('button', { name: '获取验证码' }).click()

    await expect.element(page.getByText('获取验证码成功！验证码为：1234')).toBeVisible()
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })

  it('announces committed shell preferences exactly once', async () => {
    window.localStorage.clear()
    window.localStorage.setItem('codex-admin-auth', '1')
    await router.navigate('/')

    const rendered = render(
      <ThemeProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </ThemeProvider>
    )

    await page.getByRole('banner').getByText('fxx_admin').click()
    await page.getByText('色彩模式').click()
    await page.getByText('深色').click()
    await expect.element(page.getByText('已切换到深色模式')).toBeVisible()
    expect(document.querySelectorAll('.ant-message-notice').length).toBe(1)
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')

    await page.getByRole('banner').getByText('fxx_admin').click()
    await page.getByText('表单对齐').click()
    await page.getByText('左对齐').click()
    await expect.element(page.getByText('表单已切换为左对齐')).toBeVisible()
    expect(
      Array.from(document.querySelectorAll('.ant-message-notice')).filter((notice) =>
        notice.textContent?.includes('表单已切换为左对齐')
      )
    ).toHaveLength(1)
    expect(document.documentElement.getAttribute('data-form-content-align')).toBe('left')

    rendered.rerender(
      <ThemeProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </ThemeProvider>
    )
    expect(
      Array.from(document.querySelectorAll('.ant-message-notice')).filter((notice) =>
        notice.textContent?.includes('表单已切换为左对齐')
      )
    ).toHaveLength(1)
  })
})
