import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from '@rstest/core'
import { SEARCH_COMPACT_LAYOUT_STORAGE_KEY, ThemeProvider, useTheme } from './theme-context'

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

const ThemeProbe = () => {
  const { searchCompactLayout, setSearchCompactLayout } = useTheme()

  return (
    <div>
      <span>{searchCompactLayout ? 'compact-on' : 'compact-off'}</span>
      <button type="button" onClick={() => setSearchCompactLayout(!searchCompactLayout)}>
        toggle-compact
      </button>
    </div>
  )
}

describe('theme-context', () => {
  it('hydrates and persists search compact layout preference', () => {
    window.localStorage.setItem(SEARCH_COMPACT_LAYOUT_STORAGE_KEY, 'true')

    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    )

    expect(screen.getByText('compact-on')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'toggle-compact' }))

    expect(screen.getByText('compact-off')).toBeTruthy()
    expect(window.localStorage.getItem(SEARCH_COMPACT_LAYOUT_STORAGE_KEY)).toBe('false')
  })
})
