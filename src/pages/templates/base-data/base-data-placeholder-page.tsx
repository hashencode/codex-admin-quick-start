import { Card, Empty, Typography } from 'antd'
import React, { useMemo } from 'react'
import { useLocation } from 'react-router-dom'

void React

const titleByPath: Record<string, string> = {
  '/base-data/grades': '年级管理',
  '/base-data/classes': '班级管理',
  '/base-data/teachers': '教师管理',
  '/base-data/students': '学生管理',
  '/base-data/courses': '课程管理',
  '/base-data/rooms': '场地管理',
}

export const BaseDataPlaceholderPage = () => {
  const location = useLocation()
  const title = useMemo(() => titleByPath[location.pathname] ?? '基础信息管理', [location.pathname])

  return (
    <Card variant="borderless" title={title}>
      <Empty
        description={
          <Typography.Text type="secondary">
            该模块页面正在建设中，将沿用查询表格模板与统一状态反馈。
          </Typography.Text>
        }
      />
    </Card>
  )
}
