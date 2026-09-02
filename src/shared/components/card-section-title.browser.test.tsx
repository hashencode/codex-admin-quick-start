import '../../index.css'

import React from 'react'
import { App, Card, ConfigProvider, theme } from 'antd'
import { describe, expect, it } from '@rstest/core'
import { render, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AdvancedFormPage } from '../../pages/templates/form/advanced-form-page'
import { CardSectionTitle } from './card-section-title'

void React

describe('CardSectionTitle Browser Mode', () => {
  it('keeps heading semantics and readable styles in light and dark themes', async () => {
    const { rerender } = render(
      <ConfigProvider>
        <Card title={<CardSectionTitle level={4}>审计结果</CardSectionTitle>}>内容</Card>
      </ConfigProvider>
    )

    const heading = document.querySelector<HTMLElement>('h4')
    expect(heading?.textContent).toBe('审计结果')
    const lightColor = getComputedStyle(heading as HTMLElement).color
    expect(lightColor).not.toBe('')

    rerender(
      <ConfigProvider theme={{ algorithm: theme.darkAlgorithm }}>
        <Card title={<CardSectionTitle level={4}>审计结果</CardSectionTitle>}>内容</Card>
      </ConfigProvider>
    )

    await waitFor(() => {
      const darkHeading = document.querySelector<HTMLElement>('h4')
      expect(darkHeading?.textContent).toBe('审计结果')
      expect(getComputedStyle(darkHeading as HTMLElement).color).not.toBe(lightColor)
    })
  })

  it('keeps AdvancedForm section headings below its page heading', () => {
    render(
      <ConfigProvider>
        <App>
          <MemoryRouter>
            <AdvancedFormPage />
          </MemoryRouter>
        </App>
      </ConfigProvider>
    )

    expect(document.querySelector('h4')?.textContent).toBe('高级表单')
    expect(Array.from(document.querySelectorAll('h5')).map((heading) => heading.textContent)).toEqual(
      expect.arrayContaining(['仓库管理', '任务管理', '成员管理'])
    )
  })
})
