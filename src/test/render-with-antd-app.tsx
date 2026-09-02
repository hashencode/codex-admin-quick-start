import React, { type PropsWithChildren } from 'react'
import { App } from 'antd'
import { render as testingLibraryRender, type RenderOptions } from '@testing-library/react'

export * from '@testing-library/react'

const AntAppTestWrapper = ({ children }: PropsWithChildren) => <App>{children}</App>

export const render = (ui: React.ReactNode, options?: RenderOptions) => {
  const ExistingWrapper = options?.wrapper
  const Wrapper = ExistingWrapper
    ? ({ children }: PropsWithChildren) => (
        <ExistingWrapper>
          <App>{children}</App>
        </ExistingWrapper>
      )
    : AntAppTestWrapper

  return testingLibraryRender(ui, { ...options, wrapper: Wrapper })
}
