import { EllipsisOutlined } from '@ant-design/icons'
import { Button, Divider, Dropdown, Modal, Popconfirm, Popover, theme } from 'antd'
import type { MenuProps } from 'antd'
import React, { Fragment, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

void React

export type ListRowActionSpec = {
  key: string
  label: ReactNode
  danger?: boolean
  disabled?: boolean
  visible?: boolean
  render?: ReactNode
  href?: string
  target?: string
  rel?: string
  confirm?: {
    title: string
    description?: string
    okText?: string
    cancelText?: string
  }
  onClick?: () => void | Promise<void>
}

type ListRowActionsProps = {
  actions: ListRowActionSpec[]
  moreLabel?: string
}

const DEFAULT_OVERFLOW_THRESHOLD = 4
const DEFAULT_DIRECT_ACTION_COUNT = 3

const renderDirectAction = (action: ListRowActionSpec) => {
  if (action.render) {
    return <Fragment key={action.key}>{action.render}</Fragment>
  }

  const button = (
    <Button
      key={action.key}
      type="link"
      danger={action.danger}
      disabled={action.disabled}
      className="!px-0 hover:!bg-transparent active:!bg-transparent"
      href={action.href}
      target={action.target}
      rel={action.rel}
      onClick={
        action.confirm || !action.onClick
          ? undefined
          : () => {
              void action.onClick?.()
            }
      }
    >
      {action.label}
    </Button>
  )

  if (!action.confirm) {
    return button
  }

  return (
    <Popconfirm
      key={action.key}
      title={action.confirm.title}
      description={action.confirm.description}
      okText={action.confirm.okText}
      cancelText={action.confirm.cancelText}
      onConfirm={() => {
        void action.onClick?.()
      }}
    >
      {button}
    </Popconfirm>
  )
}

export const ListRowActions = ({ actions, moreLabel = '更多操作' }: ListRowActionsProps) => {
  const { token } = theme.useToken()
  const [moreOpen, setMoreOpen] = useState(false)

  const visibleActions = useMemo(
    () => actions.filter((action) => action.visible !== false),
    [actions]
  )

  const resolvedMaxVisibleActions =
    visibleActions.length > DEFAULT_OVERFLOW_THRESHOLD
      ? DEFAULT_DIRECT_ACTION_COUNT
      : Number.POSITIVE_INFINITY

  const directActions = visibleActions.slice(0, resolvedMaxVisibleActions)
  const overflowActions = visibleActions.slice(resolvedMaxVisibleActions)
  const orderedOverflowActions = useMemo(() => {
    const normalActions: ListRowActionSpec[] = []
    const dangerActions: ListRowActionSpec[] = []

    overflowActions.forEach((action) => {
      if (action.danger) {
        dangerActions.push(action)
        return
      }

      normalActions.push(action)
    })

    return [...normalActions, ...dangerActions]
  }, [overflowActions])

  const usesCustomOverflow = orderedOverflowActions.some((action) => Boolean(action.render))

  const overflowMenuItems = useMemo<MenuProps['items']>(
    () =>
      orderedOverflowActions
        .filter((action) => !action.render)
        .map((action) => ({
          key: action.key,
          disabled: action.disabled,
          label: action.href ? (
            <a
              href={action.href}
              target={action.target}
              rel={action.rel}
              className="block w-full"
              style={
                action.disabled
                  ? undefined
                  : { color: action.danger ? token.colorError : token.colorPrimary }
              }
            >
              {action.label}
            </a>
          ) : (
            <span
              style={
                action.disabled
                  ? undefined
                  : { color: action.danger ? token.colorError : token.colorPrimary }
              }
            >
              {action.label}
            </span>
          ),
        })),
    [orderedOverflowActions, token.colorError, token.colorPrimary]
  )

  const handleOverflowMenuClick = useMemo<MenuProps['onClick']>(
    () => ({ key }) => {
      const action = orderedOverflowActions.find((item) => item.key === key)
      if (!action || action.disabled || action.href) {
        setMoreOpen(false)
        return
      }

      if (action.confirm) {
        Modal.confirm({
          title: action.confirm.title,
          content: action.confirm.description,
          okText: action.confirm.okText,
          cancelText: action.confirm.cancelText,
          onOk: () => action.onClick?.(),
        })
        setMoreOpen(false)
        return
      }

      setMoreOpen(false)
      void action.onClick?.()
    },
    [orderedOverflowActions]
  )

  const overflowContent = (
    <div className="flex min-w-[120px] flex-col">
      {orderedOverflowActions.map((action, index) => {
        if (action.render) {
          return (
            <Fragment key={action.key}>
              {action.render}
              {index < orderedOverflowActions.length - 1 ? <Divider className="!my-1" /> : null}
            </Fragment>
          )
        }

        const button = (
          <Button
            key={action.key}
            type="link"
            danger={action.danger}
            disabled={action.disabled}
            className="!flex !w-full !justify-start !px-0 hover:!bg-transparent active:!bg-transparent"
            onClick={
              action.confirm || !action.onClick
                ? undefined
                : () => {
                    setMoreOpen(false)
                    void action.onClick?.()
                  }
            }
          >
            {action.label}
          </Button>
        )

        const content = action.confirm ? (
          <Popconfirm
            key={action.key}
            title={action.confirm.title}
            description={action.confirm.description}
            okText={action.confirm.okText}
            cancelText={action.confirm.cancelText}
            onConfirm={() => {
              setMoreOpen(false)
              void action.onClick?.()
            }}
          >
            {button}
          </Popconfirm>
        ) : (
          button
        )

        return (
          <Fragment key={action.key}>
            {content}
            {index < orderedOverflowActions.length - 1 ? <Divider className="!my-1" /> : null}
          </Fragment>
        )
      })}
    </div>
  )

  const moreButton = (
    <Button
      type="text"
      className="!min-w-0 !px-0 hover:!bg-transparent"
      style={{ color: token.colorText }}
      aria-label={moreLabel}
      icon={<EllipsisOutlined />}
    />
  )

  return (
    <div className="inline-flex items-center">
      {directActions.map((action, index) => (
        <Fragment key={action.key}>
          {renderDirectAction(action)}
          {index < directActions.length - 1 || overflowActions.length > 0 ? (
            <Divider orientation="vertical" />
          ) : null}
        </Fragment>
      ))}
      {overflowActions.length > 0 ? (
        usesCustomOverflow ? (
          <Popover
            trigger="click"
            placement="bottomRight"
            open={moreOpen}
            onOpenChange={setMoreOpen}
            content={overflowContent}
          >
            {moreButton}
          </Popover>
        ) : (
          <Dropdown
            trigger={['click']}
            placement="bottomRight"
            open={moreOpen}
            onOpenChange={setMoreOpen}
            menu={{ items: overflowMenuItems, onClick: handleOverflowMenuClick }}
          >
            {moreButton}
          </Dropdown>
        )
      ) : null}
    </div>
  )
}
