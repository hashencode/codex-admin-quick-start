import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from '@rstest/core'
import { ListPromptGeneratorPage } from './list-prompt-generator-page'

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

if (!window.BroadcastChannel) {
  class BroadcastChannelMock {
    name: string
    onmessage: ((event: MessageEvent) => void) | null = null
    constructor(name: string) {
      this.name = name
    }
    postMessage(data: unknown) {
      void data
    }
    close() {}
  }

  window.BroadcastChannel = BroadcastChannelMock as unknown as typeof BroadcastChannel
}

describe('ListPromptGeneratorPage', () => {
  it('renders default generated prompt content', () => {
    render(<ListPromptGeneratorPage />)

    const output = screen.getByLabelText('生成提示词结果') as HTMLTextAreaElement
    expect(output.value).toContain('在当前项目实现【年级管理】相关页面')
    expect(output.value).toContain('GET /api/v1/grades')
    expect(output.value).toContain('PATCH /api/v1/grades/{id}/status')
  })

  it('updates prompt when 查看 action is unchecked', () => {
    render(<ListPromptGeneratorPage />)

    fireEvent.click(screen.getByLabelText('查看'))

    const output = screen.getByLabelText('生成提示词结果') as HTMLTextAreaElement
    expect(output.value).not.toContain('查看：跳转 /dev/base-data/grade/form?mode=readonly&id=<id>')
  })
})
