import { Switch, Tag, message } from 'antd'
import { useState } from 'react'
import { isMswEnabled, setMswEnabled } from '../../../infrastructure/msw/msw-switch'

export const MswToggle = () => {
  const [enabled, setEnabled] = useState(() => isMswEnabled())

  const onChange = (nextEnabled: boolean) => {
    setMswEnabled(nextEnabled)
    setEnabled(nextEnabled)
    void message.info(`MSW 已${nextEnabled ? '启用' : '关闭'}，页面将刷新生效`)
    window.location.reload()
  }

  return (
    <div className="mr-2 flex items-center gap-2 rounded border border-slate-200 px-2 py-1">
      <Tag color={enabled ? 'green' : 'default'} className="!mr-0">
        MSW
      </Tag>
      <Switch size="small" checked={enabled} onChange={onChange} />
    </div>
  )
}
