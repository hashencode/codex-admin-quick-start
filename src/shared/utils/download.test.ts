import { afterEach, beforeEach, describe, expect, it } from '@rstest/core'
import { buildDownloadUrl, downloadBlob } from './download'

let createObjectUrlCalled = 0
let revokeObjectUrlCalled = 0
let anchorClickCalled = 0
let openedUrl = ''
let openedTarget = ''
let openedFeatures = ''

const originalCreateObjectURL = window.URL.createObjectURL
const originalRevokeObjectURL = window.URL.revokeObjectURL
const originalAnchorClick = HTMLAnchorElement.prototype.click
const originalWindowOpen = window.open

beforeEach(() => {
  createObjectUrlCalled = 0
  revokeObjectUrlCalled = 0
  anchorClickCalled = 0
  openedUrl = ''
  openedTarget = ''
  openedFeatures = ''

  window.URL.createObjectURL = () => {
    createObjectUrlCalled += 1
    return 'blob:download-test'
  }
  window.URL.revokeObjectURL = () => {
    revokeObjectUrlCalled += 1
  }
  HTMLAnchorElement.prototype.click = () => {
    anchorClickCalled += 1
  }
  window.open = ((url?: string | URL, target?: string, features?: string) => {
    openedUrl = String(url)
    openedTarget = target || ''
    openedFeatures = features || ''
    return null
  }) as typeof window.open
})

afterEach(() => {
  window.URL.createObjectURL = originalCreateObjectURL
  window.URL.revokeObjectURL = originalRevokeObjectURL
  HTMLAnchorElement.prototype.click = originalAnchorClick
  window.open = originalWindowOpen
})

describe('download utils', () => {
  it('downloads blob response and reads content-disposition file name', async () => {
    const result = await downloadBlob({
      request: async () => ({
        data: new Blob(['content']),
        headers: {
          'content-disposition': "attachment; filename*=UTF-8''report.xlsx",
        },
      }),
      fallbackFileName: 'fallback.xlsx',
      fallbackUrl: '/download/fallback',
    })

    expect(result.method).toBe('blob')
    if (result.method === 'blob') {
      expect(result.fileName).toBe('report.xlsx')
    }
    expect(createObjectUrlCalled).toBe(1)
    expect(anchorClickCalled).toBe(1)
    expect(revokeObjectUrlCalled).toBe(1)
    expect(openedUrl).toBe('')
  })

  it('decodes percent-encoded file names from content-disposition', async () => {
    const result = await downloadBlob({
      request: async () => ({
        data: new Blob(['content']),
        headers: {
          'content-disposition': 'attachment; filename="%E8%A5%BF%E5%AD%A6%E4%B8%AD.xlsx"',
        },
      }),
      fallbackFileName: 'fallback.xlsx',
    })

    expect(result.method).toBe('blob')
    if (result.method === 'blob') {
      expect(result.fileName).toBe('西学中.xlsx')
    }
    expect(anchorClickCalled).toBe(1)
    expect(openedUrl).toBe('')
  })

  it('opens fallback url when blob request fails', async () => {
    const result = await downloadBlob({
      request: async () => {
        throw new Error('request failed')
      },
      fallbackFileName: 'fallback.xlsx',
      fallbackUrl: '/download/fallback?type=1',
    })

    expect(result.method).toBe('fallback')
    if (result.method === 'fallback') {
      expect(result.fallbackUrl).toBe('/download/fallback?type=1')
    }
    expect(anchorClickCalled).toBe(0)
    expect(openedUrl).toBe('/download/fallback?type=1')
    expect(openedTarget).toBe('_blank')
    expect(openedFeatures).toBe('noopener,noreferrer')
  })

  it('rejects without opening a fallback window when no fallback url is provided', async () => {
    await expect(
      downloadBlob({
        request: async () => {
          throw new Error('request failed')
        },
        fallbackFileName: 'fallback.xlsx',
      })
    ).rejects.toThrow('request failed')

    expect(anchorClickCalled).toBe(0)
    expect(openedUrl).toBe('')
  })

  it('does not fallback when response is a json error blob', async () => {
    await expect(
      downloadBlob({
        request: async () => ({
          data: new Blob([JSON.stringify({ message: '导出失败' })]),
          headers: { 'content-type': 'application/json;charset=utf-8' },
        }),
        fallbackFileName: 'fallback.xlsx',
        fallbackUrl: '/download/fallback',
      })
    ).rejects.toThrow('导出失败')

    expect(anchorClickCalled).toBe(0)
    expect(openedUrl).toBe('')
  })

  it('builds download urls with filtered query params', () => {
    expect(
      buildDownloadUrl('/api/export?status=2', {
        size: 9999,
        keyword: 'abc',
        empty: '',
        missing: undefined,
      })
    ).toBe('/api/export?status=2&size=9999&keyword=abc')
  })
})
