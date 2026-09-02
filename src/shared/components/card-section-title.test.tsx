import React from 'react'
import { render, screen } from '../../test/render-with-antd-app'
import { describe, expect, it } from '@rstest/core'
import { CardSectionTitle } from './card-section-title'

void React

describe('CardSectionTitle', () => {
  it('renders a configurable semantic heading without a Card wrapper', () => {
    const { container } = render(
      <CardSectionTitle id="members-heading" level={4} tabIndex={-1}>
        成员管理
      </CardSectionTitle>
    )

    const heading = screen.getByRole('heading', { level: 4, name: '成员管理' })
    expect(heading.id).toBe('members-heading')
    expect(heading.tabIndex).toBe(-1)
    expect(heading.style.margin).toBe('0px')
    expect(container.querySelector('.ant-card')).toBeNull()
  })

})
