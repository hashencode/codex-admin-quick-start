import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from '@rstest/core'
import React from 'react'
import { normalizeUploadUrl, UploadFormItem, type UploadFormItemValue } from './upload-form-item'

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

const getUploadInput = (container: HTMLElement) => {
  const input = container.querySelector('input[type="file"]') as HTMLInputElement | null
  expect(input).toBeTruthy()
  return input as HTMLInputElement
}

const getUploadSelect = (container: HTMLElement) => {
  const uploadSelect = container.querySelector('.ax-upload-form-item .ant-upload-select')
  expect(uploadSelect).toBeTruthy()
  return uploadSelect as HTMLElement
}

describe('UploadFormItem', () => {
  it('normalizes host-only upload urls for preview display', () => {
    expect(normalizeUploadUrl('oss.example.com/license.png')).toBe('https://oss.example.com/license.png')
    expect(normalizeUploadUrl('//oss.example.com/license.png')).toBe('https://oss.example.com/license.png')
    expect(normalizeUploadUrl('/uploads/license.png')).toBe('/uploads/license.png')
    expect(normalizeUploadUrl('uploads/license.png')).toBe('uploads/license.png')
  })

  it('renders tooltip with upload spacing and no nested button', () => {
    const tooltip = '请上传格式为jpg、jpeg、png格式，大小不超过10MB的文件'
    const { container } = render(
      <UploadFormItem tooltip={tooltip} uploadFile={async () => 'https://oss.example.com/license.png'} />
    )

    const hint = screen.getByText(tooltip)
    expect(hint.className.split(/\s+/)).toContain('mt-2')
    expect(hint.className.split(/\s+/)).toContain('text-description')
    expect(container.querySelector('.ax-upload-form-item')?.nextElementSibling).toBe(hint)
    expect(container.querySelector('.ax-upload-form-item button')).toBeNull()
  })

  it('writes uploaded url when upload succeeds', async () => {
    const changes: Array<UploadFormItemValue | undefined> = []
    let uploadedFileName = ''
    const uploadFile = async (file: File) => {
      uploadedFileName = file.name
      return 'https://oss.example.com/license.png'
    }

    const { container } = render(
      <UploadFormItem uploadFile={uploadFile} onChange={(nextValue) => changes.push(nextValue)} />
    )

    fireEvent.change(getUploadInput(container), {
      target: {
        files: [new File(['image'], 'license.png', { type: 'image/png' })],
      },
    })

    await waitFor(() => {
      expect(changes[0]).toBe('https://oss.example.com/license.png')
    })
    expect(uploadedFileName).toBe('license.png')
  })

  it('keeps current value when upload fails', async () => {
    const changes: Array<UploadFormItemValue | undefined> = []
    let rejectUpload: ((error: Error) => void) | undefined
    const uploadFile = () =>
      new Promise<string>((_, reject) => {
        rejectUpload = reject
      })

    const { container } = render(
      <UploadFormItem uploadFile={uploadFile} onChange={(nextValue) => changes.push(nextValue)} />
    )

    fireEvent.change(getUploadInput(container), {
      target: {
        files: [new File(['image'], 'license.png', { type: 'image/png' })],
      },
    })

    await waitFor(() => {
      expect(rejectUpload).toBeTruthy()
      expect(container.querySelector('.ant-upload-list-item-uploading')).toBeTruthy()
    })

    rejectUpload?.(new Error('上传失败'))

    await waitFor(() => {
      expect(getUploadSelect(container)).toBeTruthy()
    })
    expect(changes.length).toBe(0)
  })

  it('rejects files over size limit before calling upload', () => {
    const changes: Array<UploadFormItemValue | undefined> = []
    let uploadCount = 0
    const uploadFile = async () => {
      uploadCount += 1
      return 'https://oss.example.com/large.png'
    }

    const { container } = render(
      <UploadFormItem
        fileSizeLimitMB={0.000001}
        uploadFile={uploadFile}
        onChange={(nextValue) => changes.push(nextValue)}
      />
    )

    fireEvent.change(getUploadInput(container), {
      target: {
        files: [new File(['larger-than-limit'], 'large.png', { type: 'image/png' })],
      },
    })

    expect(uploadCount).toBe(0)
    expect(changes.length).toBe(0)
  })

  it('keeps disabled upload control when readonly value is missing', () => {
    const { container } = render(
      <UploadFormItem readonly uploadFile={async () => 'https://oss.example.com/next.png'} />
    )

    expect(getUploadSelect(container).className).toContain('ant-upload-disabled')
    const input = container.querySelector('input[type="file"]') as HTMLInputElement | null
    expect(input?.disabled).toBe(true)
  })

  it('disables mutation controls in readonly mode when value exists', () => {
    const { container } = render(
      <UploadFormItem
        readonly
        value="oss.example.com/existing.png"
        uploadFile={async () => 'https://oss.example.com/next.png'}
      />
    )

    expect(container.querySelector('.ax-upload-form-item')).toBeTruthy()
    const input = container.querySelector('input[type="file"]') as HTMLInputElement | null
    expect(input?.disabled).toBe(true)
    expect(container.innerHTML).toContain('https://oss.example.com/existing.png')
  })
})
