import React from 'react'
import { Typography } from 'antd'
import type { ReactNode } from 'react'

export type CardSectionTitleProps = {
  children: ReactNode
  id?: string
  level?: 2 | 3 | 4 | 5
  tabIndex?: number
}

void React

export const CardSectionTitle = ({ children, id, level = 3, tabIndex }: CardSectionTitleProps) => (
  <Typography.Title id={id} level={level} tabIndex={tabIndex} style={{ margin: 0 }}>
    {children}
  </Typography.Title>
)
