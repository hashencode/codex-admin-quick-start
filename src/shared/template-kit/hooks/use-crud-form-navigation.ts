import { useCallback } from 'react'
import type { FormMode } from '../../../routes/form-route-contract'

const WINDOW_CLOSE_FALLBACK_DELAY = 160

type ClosableWindow = Pick<Window, 'closed' | 'close' | 'setTimeout'> & {
  history: Pick<History, 'length' | 'back'>
  location: Pick<Location, 'assign'>
}

const getCurrentWindow = (): ClosableWindow => window

export const closeWindowWithFallback = (
  fallbackPath: string,
  targetWindow: ClosableWindow = getCurrentWindow()
) => {
  targetWindow.close()

  targetWindow.setTimeout(() => {
    if (targetWindow.closed) {
      return
    }

    if (targetWindow.history.length > 1) {
      targetWindow.history.back()
      return
    }

    targetWindow.location.assign(fallbackPath)
  }, WINDOW_CLOSE_FALLBACK_DELAY)
}

export const goBackOrCloseWindow = (
  fallbackPath: string,
  targetWindow: ClosableWindow = getCurrentWindow()
) => {
  if (targetWindow.history.length > 1) {
    targetWindow.history.back()
    return
  }

  closeWindowWithFallback(fallbackPath, targetWindow)
}

export const useCrudFormNavigation = (formRoute: string) => {
  const openFormPage = useCallback(
    (mode: FormMode, resourceKey?: string) => {
      const params = new URLSearchParams({ mode })
      if (resourceKey) {
        params.set('id', resourceKey)
      }

      const url = `${formRoute}?${params.toString()}`
      window.open(url, '_blank', 'noopener,noreferrer')
    },
    [formRoute]
  )

  return {
    openFormPage,
  }
}
