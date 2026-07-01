import { Empty, Select, Spin } from 'antd'
import type { SelectProps } from 'antd'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

void React

export type RemoteSearchSelectValue = string | number

export type RemoteSearchSelectOption<TRaw = unknown> = {
  label: string
  value: RemoteSearchSelectValue
  raw?: TRaw
}

type RemoteSearchSelectProps<
  TRaw = unknown,
  TValue extends RemoteSearchSelectValue = RemoteSearchSelectValue,
> = Omit<SelectProps<TValue>, 'options' | 'filterOption' | 'onSearch' | 'notFoundContent'> & {
  defaultOptions?: RemoteSearchSelectOption<TRaw>[]
  fetchOptions: (keyword: string, current?: number) => Promise<RemoteSearchSelectOption<TRaw>[]>
  enablePagination?: boolean
  loadOnMount?: boolean
}

const DEFAULT_PAGE = 1
const SEARCH_DEBOUNCE_MS = 300

type DebouncedSearch = ((keyword: string) => void) & {
  cancel: () => void
}

const uniqueByValue = <TRaw,>(items: RemoteSearchSelectOption<TRaw>[]) => {
  const seenValues = new Set<RemoteSearchSelectValue>()
  return items.filter((item) => {
    if (seenValues.has(item.value)) {
      return false
    }

    seenValues.add(item.value)
    return true
  })
}

const createDebouncedSearch = (callback: (keyword: string) => void): DebouncedSearch => {
  let timer: number | undefined

  const debouncedSearch = ((keyword: string) => {
    if (timer) {
      window.clearTimeout(timer)
    }

    timer = window.setTimeout(() => {
      callback(keyword)
    }, SEARCH_DEBOUNCE_MS)
  }) as DebouncedSearch

  debouncedSearch.cancel = () => {
    if (!timer) {
      return
    }

    window.clearTimeout(timer)
    timer = undefined
  }

  return debouncedSearch
}

export const RemoteSearchSelect = <
  TRaw,
  TValue extends RemoteSearchSelectValue = RemoteSearchSelectValue,
>({
  defaultOptions,
  enablePagination = true,
  fetchOptions,
  loadOnMount = true,
  onChange,
  onClear,
  ...props
}: RemoteSearchSelectProps<TRaw, TValue>) => {
  const [options, setOptions] = useState<RemoteSearchSelectOption<TRaw>[]>(defaultOptions ?? [])
  const [loading, setLoading] = useState(false)
  const currentPage = useRef(DEFAULT_PAGE)
  const currentKeyword = useRef('')
  const activeRequestId = useRef(0)
  const mounted = useRef(true)

  const mergeOptions = useCallback(
    (nextOptions: RemoteSearchSelectOption<TRaw>[], replace = false) => {
      setOptions((current) => uniqueByValue(replace ? nextOptions : [...current, ...nextOptions]))
    },
    []
  )

  const loadPage = useCallback(
    async (keyword: string, current = DEFAULT_PAGE, replace = false) => {
      const requestId = activeRequestId.current + 1
      activeRequestId.current = requestId
      setLoading(true)
      try {
        const nextOptions = await fetchOptions(keyword, current)
        if (!mounted.current || activeRequestId.current !== requestId) {
          return
        }

        mergeOptions(nextOptions, replace)
      } finally {
        if (mounted.current && activeRequestId.current === requestId) {
          setLoading(false)
        }
      }
    },
    [fetchOptions, mergeOptions]
  )

  useEffect(() => {
    if (defaultOptions?.length) {
      mergeOptions(defaultOptions, true)
    }
  }, [defaultOptions, mergeOptions])

  useEffect(() => {
    if (!loadOnMount) {
      return
    }
    void loadPage('', DEFAULT_PAGE, true)
  }, [loadOnMount, loadPage])

  const handleSearch = useMemo(
    () =>
      createDebouncedSearch((keyword: string) => {
        currentKeyword.current = keyword
        currentPage.current = DEFAULT_PAGE
        void loadPage(keyword, DEFAULT_PAGE, true)
      }),
    [loadPage]
  )

  useEffect(() => {
    mounted.current = true

    return () => {
      mounted.current = false
      activeRequestId.current += 1
      handleSearch.cancel()
    }
  }, [handleSearch])

  const handleClear = useCallback(() => {
    handleSearch.cancel()
    currentKeyword.current = ''
    currentPage.current = DEFAULT_PAGE
    void loadPage('', DEFAULT_PAGE, true)
    onClear?.()
  }, [handleSearch, loadPage, onClear])

  const handleChange = useCallback<NonNullable<SelectProps<TValue>['onChange']>>(
    (value, option) => {
      onChange?.(value, option)
    },
    [onChange]
  )

  const handlePopupScroll = useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      const target = event.currentTarget
      const reachBottom = target.scrollTop + target.clientHeight >= target.scrollHeight - 8
      if (!reachBottom || loading) {
        return
      }

      currentPage.current += 1
      void loadPage(currentKeyword.current, currentPage.current)
    },
    [loadPage, loading]
  )

  return (
    <Select<TValue>
      allowClear
      showSearch={{
        optionFilterProp: 'label',
        filterOption: false,
        onSearch: handleSearch,
      }}
      notFoundContent={loading ? <Spin size="small" /> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
      onClear={handleClear}
      onChange={handleChange}
      onPopupScroll={enablePagination ? handlePopupScroll : undefined}
      options={options as SelectProps<TValue>['options']}
      {...props}
    />
  )
}
