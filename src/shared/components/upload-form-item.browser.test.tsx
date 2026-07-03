import '../../index.css'

import { expect, it, describe } from '@rstest/core'
import { page } from '@rstest/browser'
import { render } from '@testing-library/react'
import React from 'react'
import { UploadFormItem } from './upload-form-item'

void React

describe('UploadFormItem Browser Mode', () => {
  it('renders the card trigger and tooltip spacing in a real browser', async () => {
    render(
      <UploadFormItem
        tooltip="请上传格式为jpg、jpeg、png格式，大小不超过10MB的文件"
        uploadFile={async () => 'https://oss.example.com/license.png'}
      />
    )

    await expect.element(page.locator('.ax-upload-form-item .ant-upload-select')).toBeVisible()
    await expect.element(page.getByText('请上传格式为jpg、jpeg、png格式，大小不超过10MB的文件')).toBeVisible()

    const uploadSelect = document.querySelector('.ax-upload-form-item .ant-upload-select')
    const tooltip = document.querySelector('.mt-2.text-description')
    expect(uploadSelect).toBeTruthy()
    expect(tooltip).toBeTruthy()

    const uploadRect = (uploadSelect as HTMLElement).getBoundingClientRect()
    const tooltipRect = (tooltip as HTMLElement).getBoundingClientRect()

    expect(Math.round(uploadRect.width)).toBe(102)
    expect(Math.round(uploadRect.height)).toBe(102)
    expect(Math.round(tooltipRect.top - uploadRect.bottom)).toBe(8)
    expect(document.querySelector('.ax-upload-form-item button')).toBeNull()
  })
})
