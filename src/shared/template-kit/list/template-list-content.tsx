import React from 'react'
import type { ReactNode } from 'react'
import { QueryStateBlock } from '../../components/query-state-block'

void React

type TemplateListContentProps = {
  showInitialLoading: boolean
  showError: boolean
  showPartial: boolean
  showEmpty: boolean
  errorMessage?: string
  partialMessage?: string
  onRetry: () => void
  onReloadPartial: () => void
  onResetEmpty: () => void
  tableNode: ReactNode
}

export const TemplateListContent = ({
  showInitialLoading,
  showError,
  showPartial,
  showEmpty,
  errorMessage,
  partialMessage,
  onRetry,
  onReloadPartial,
  onResetEmpty,
  tableNode,
}: TemplateListContentProps) => {
  if (showInitialLoading) {
    return <QueryStateBlock state="loading" title="正在加载规则列表..." />
  }

  if (showError) {
    return (
      <QueryStateBlock
        state="error"
        title="规则列表加载失败"
        description={errorMessage || '请检查网络连接或稍后重试。'}
        primaryActionLabel="重试"
        onPrimaryAction={onRetry}
      />
    )
  }

  if (showPartial) {
    return (
      <QueryStateBlock
        state="partial"
        title="当前仅返回部分数据"
        description={partialMessage ?? '请检查网络后重试。'}
        primaryActionLabel="重新加载"
        onPrimaryAction={onReloadPartial}
      >
        {tableNode}
      </QueryStateBlock>
    )
  }

  if (showEmpty) {
    return (
      <QueryStateBlock
        state="empty"
        title="当前筛选条件下没有数据"
        description="尝试重置筛选条件后重新查询。"
        primaryActionLabel="重置筛选"
        onPrimaryAction={onResetEmpty}
      />
    )
  }

  return <>{tableNode}</>
}
