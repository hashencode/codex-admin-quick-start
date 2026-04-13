import {
  BarChartOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DashboardOutlined,
  ExclamationCircleOutlined,
  FormOutlined,
  ProfileOutlined,
  SearchOutlined,
  TableOutlined,
} from '@ant-design/icons'
import { createElement, type ReactNode } from 'react'
import type { PermissionKey } from '../infrastructure/auth/permissions'
import { lazyPage } from '../shared/utils/lazy-page'

export type RouteKey =
  | 'welcome'
  | 'analysis'
  | 'table-query'
  | 'search-projects'
  | 'basic-form'
  | 'step-form'
  | 'advanced-form'
  | 'basic-profile'
  | 'result-success'
  | 'result-fail'
  | 'exception-403'
  | 'exception-404'
  | 'exception-500'

export type RouteContract = {
  key: RouteKey
  path: string
  title: string
  icon: ReactNode
  permission: PermissionKey
  inMenu: boolean
  breadcrumb: string[]
  component: () => ReactNode
}

export const routeContracts: RouteContract[] = [
  {
    key: 'welcome',
    path: '/',
    title: 'Welcome',
    icon: createElement(DashboardOutlined),
    permission: 'dashboard.read',
    inMenu: true,
    breadcrumb: ['Home', 'Welcome'],
    component: () =>
      lazyPage(() => import('../domain/dashboard/welcome-page').then((m) => ({ default: m.WelcomePage }))),
  },
  {
    key: 'analysis',
    path: '/dashboard/analysis',
    title: 'Analysis',
    icon: createElement(BarChartOutlined),
    permission: 'dashboard.read',
    inMenu: true,
    breadcrumb: ['Dashboard', 'Analysis'],
    component: () =>
      lazyPage(() => import('../domain/dashboard/analysis-page').then((m) => ({ default: m.AnalysisPage }))),
  },
  {
    key: 'table-query',
    path: '/list/table',
    title: 'Table Query',
    icon: createElement(TableOutlined),
    permission: 'list.read',
    inMenu: true,
    breadcrumb: ['List', 'Table Query'],
    component: () =>
      lazyPage(() => import('../domain/list/table-query-page').then((m) => ({ default: m.TableQueryPage }))),
  },
  {
    key: 'search-projects',
    path: '/list/search/projects',
    title: 'Search List',
    icon: createElement(SearchOutlined),
    permission: 'list.read',
    inMenu: true,
    breadcrumb: ['List', 'Search Projects'],
    component: () =>
      lazyPage(() => import('../domain/list/search-projects-page').then((m) => ({ default: m.SearchProjectsPage }))),
  },
  {
    key: 'basic-form',
    path: '/form/basic-form',
    title: 'Basic Form',
    icon: createElement(FormOutlined),
    permission: 'form.write',
    inMenu: true,
    breadcrumb: ['Form', 'Basic Form'],
    component: () =>
      lazyPage(() => import('../domain/form/basic-form-page').then((m) => ({ default: m.BasicFormPage }))),
  },
  {
    key: 'step-form',
    path: '/form/step-form',
    title: 'Step Form',
    icon: createElement(FormOutlined),
    permission: 'form.write',
    inMenu: true,
    breadcrumb: ['Form', 'Step Form'],
    component: () =>
      lazyPage(() => import('../domain/form/step-form-page').then((m) => ({ default: m.StepFormPage }))),
  },
  {
    key: 'advanced-form',
    path: '/form/advanced-form',
    title: 'Advanced Form',
    icon: createElement(FormOutlined),
    permission: 'form.write',
    inMenu: true,
    breadcrumb: ['Form', 'Advanced Form'],
    component: () =>
      lazyPage(() => import('../domain/form/advanced-form-page').then((m) => ({ default: m.AdvancedFormPage }))),
  },
  {
    key: 'basic-profile',
    path: '/profile/basic',
    title: 'Basic Profile',
    icon: createElement(ProfileOutlined),
    permission: 'profile.read',
    inMenu: true,
    breadcrumb: ['Profile', 'Basic'],
    component: () =>
      lazyPage(() => import('../domain/profile/basic-profile-page').then((m) => ({ default: m.BasicProfilePage }))),
  },
  {
    key: 'result-success',
    path: '/result/success',
    title: 'Success Result',
    icon: createElement(CheckCircleOutlined),
    permission: 'result.read',
    inMenu: true,
    breadcrumb: ['Result', 'Success'],
    component: () =>
      lazyPage(() => import('../domain/dashboard/result-success-page').then((m) => ({ default: m.ResultSuccessPage }))),
  },
  {
    key: 'result-fail',
    path: '/result/fail',
    title: 'Fail Result',
    icon: createElement(CloseCircleOutlined),
    permission: 'result.read',
    inMenu: true,
    breadcrumb: ['Result', 'Fail'],
    component: () =>
      lazyPage(() => import('../domain/dashboard/result-fail-page').then((m) => ({ default: m.ResultFailPage }))),
  },
  {
    key: 'exception-403',
    path: '/exception/403',
    title: '403',
    icon: createElement(ExclamationCircleOutlined),
    permission: 'exception.read',
    inMenu: true,
    breadcrumb: ['Exception', '403'],
    component: () =>
      lazyPage(() => import('../domain/exception/forbidden-page').then((m) => ({ default: m.ForbiddenPage }))),
  },
  {
    key: 'exception-500',
    path: '/exception/500',
    title: '500',
    icon: createElement(ExclamationCircleOutlined),
    permission: 'exception.read',
    inMenu: true,
    breadcrumb: ['Exception', '500'],
    component: () =>
      lazyPage(() => import('../domain/exception/server-error-page').then((m) => ({ default: m.ServerErrorPage }))),
  },
  {
    key: 'exception-404',
    path: '*',
    title: '404',
    icon: createElement(ExclamationCircleOutlined),
    permission: 'exception.read',
    inMenu: false,
    breadcrumb: ['Exception', '404'],
    component: () =>
      lazyPage(() => import('../domain/exception/not-found-page').then((m) => ({ default: m.NotFoundPage }))),
  },
]
