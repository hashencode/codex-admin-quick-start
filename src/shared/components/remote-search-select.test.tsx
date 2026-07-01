import React, { useState } from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from '@rstest/core'
import {
  RemoteSearchSelect,
  type RemoteSearchSelectOption,
} from './remote-search-select'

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

type Deferred<T> = {
  promise: Promise<T>
  resolve: (value: T) => void
}

const createDeferred = <T,>(): Deferred<T> => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((nextResolve) => {
    resolve = nextResolve
  })

  return { promise, resolve }
}

const waitForSearchDebounce = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 350))
  })
}

describe('RemoteSearchSelect', () => {
  it('reloads empty-keyword options when clear is clicked', async () => {
    const requestLog: Array<[string, number | undefined]> = []

    const fetchOptions = async (keyword: string, current?: number) => {
      requestLog.push([keyword, current])

      if (keyword) {
        return [{ label: `(${keyword})搜索结果`, value: 2 }]
      }

      return [{ label: '(1)基础课程', value: 1 }]
    }

    const Wrapper = () => {
      const [value, setValue] = useState<number | undefined>(1)

      return (
        <RemoteSearchSelect
          value={value}
          onChange={(nextValue) => setValue(nextValue as number | undefined)}
          defaultOptions={[{ label: '(1)基础课程', value: 1 }]}
          fetchOptions={fetchOptions}
          loadOnMount={false}
        />
      )
    }

    const { container } = render(<Wrapper />)

    const clearTrigger = container.querySelector('.ant-select-clear')
    expect(clearTrigger).toBeTruthy()

    fireEvent.mouseDown(clearTrigger as HTMLElement)
    fireEvent.click(clearTrigger as HTMLElement)

    await waitFor(() => {
      expect(requestLog).toContainEqual(['', 1])
    })
  })

  it('ignores stale search results when an older request resolves last', async () => {
    const requests = new Map<string, Deferred<RemoteSearchSelectOption[]>>()

    const fetchOptions = (keyword: string) => {
      const deferred = createDeferred<RemoteSearchSelectOption[]>()
      requests.set(keyword, deferred)
      return deferred.promise
    }

    render(
      <RemoteSearchSelect
        open
        fetchOptions={fetchOptions}
        loadOnMount={false}
      />
    )

    const input = screen.getByRole('combobox')

    fireEvent.change(input, { target: { value: 'old' } })
    await waitForSearchDebounce()

    await waitFor(() => {
      expect(requests.has('old')).toBe(true)
    })

    fireEvent.change(input, { target: { value: 'new' } })
    await waitForSearchDebounce()

    await waitFor(() => {
      expect(requests.has('new')).toBe(true)
    })

    const newRequest = requests.get('new')
    expect(newRequest).toBeTruthy()
    await act(async () => {
      newRequest?.resolve([{ label: 'new result', value: 2 }])
      await newRequest?.promise
    })

    await waitFor(() => {
      expect(screen.getByText('new result')).toBeTruthy()
    })

    const oldRequest = requests.get('old')
    expect(oldRequest).toBeTruthy()
    await act(async () => {
      oldRequest?.resolve([{ label: 'old result', value: 1 }])
      await oldRequest?.promise
    })

    expect(screen.getByText('new result')).toBeTruthy()
    expect(screen.queryByText('old result')).toBeNull()
  })

  it('keeps remote search active after StrictMode remounts the component', async () => {
    const requestLog: string[] = []

    const fetchOptions = async (keyword: string) => {
      requestLog.push(keyword)
      return [{ label: `${keyword} result`, value: 1 }]
    }

    render(
      <React.StrictMode>
        <RemoteSearchSelect
          fetchOptions={fetchOptions}
          loadOnMount={false}
        />
      </React.StrictMode>
    )

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'strict' },
    })
    await waitForSearchDebounce()

    await waitFor(() => {
      expect(requestLog).toContain('strict')
    })
  })
})
