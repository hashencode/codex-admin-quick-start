const MSW_STORAGE_KEY = 'template-msw-enabled'

export const isMswToggleAvailable = (): boolean => {
  return import.meta.env.DEV
}

export const isMswEnabled = (): boolean => {
  if (!isMswToggleAvailable()) {
    return false
  }

  if (typeof window === 'undefined') {
    return false
  }

  const stored = window.localStorage.getItem(MSW_STORAGE_KEY)

  if (stored === null) {
    return true
  }

  return stored === 'true'
}

export const setMswEnabled = (enabled: boolean) => {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(MSW_STORAGE_KEY, String(enabled))
}
