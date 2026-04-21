import { DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import {
  Button,
  Card,
  Checkbox,
  Col,
  Divider,
  Flex,
  Input,
  message,
  Row,
  Select,
  Space,
  Typography,
} from 'antd'
import React, { useCallback, useMemo, useState } from 'react'

void React

const { TextArea } = Input

type ActionType = 'add' | 'edit' | 'view'
type RowItem = {
  id: string
  enabled: boolean
  name: string
  component: string
  desc: string
}

const componentOptions = [
  'Input',
  'Select',
  'DatePicker',
  'DatePicker（年份选择）',
  'InputNumber',
  'Switch',
  'Radio',
  'Checkbox',
  'TextArea',
]

let seed = 0
const nextId = () => `row-${Date.now()}-${seed++}`

const defaultSearchRows: RowItem[] = [
  { id: nextId(), enabled: true, name: '学年', component: 'DatePicker（年份选择）', desc: '' },
  { id: nextId(), enabled: true, name: '年级名称', component: 'Input', desc: '' },
  { id: nextId(), enabled: true, name: '年级状态', component: 'Select', desc: '' },
]

const defaultDisplayRows: RowItem[] = [
  { id: nextId(), enabled: true, name: '年级ID', component: '', desc: '' },
  { id: nextId(), enabled: true, name: '所属校区ID', component: '', desc: '' },
  { id: nextId(), enabled: true, name: '学年', component: '', desc: '' },
  { id: nextId(), enabled: true, name: '年级名称', component: '', desc: '' },
  { id: nextId(), enabled: true, name: '年级状态', component: '', desc: '' },
]

const defaultFormRows: RowItem[] = [
  { id: nextId(), enabled: true, name: '年级ID', component: 'Input', desc: '隐藏' },
  { id: nextId(), enabled: true, name: '所属校区ID', component: 'Input', desc: '隐藏' },
  { id: nextId(), enabled: true, name: '学年', component: 'DatePicker（年份选择）', desc: '' },
  { id: nextId(), enabled: true, name: '年级名称', component: 'Input', desc: '' },
  { id: nextId(), enabled: true, name: '年级状态', component: 'Select', desc: '' },
]

const formatRows = (rows: RowItem[], withComponent: boolean) => {
  const enabledRows = rows.filter((item) => item.enabled && item.name.trim())
  if (enabledRows.length === 0) return '- （未配置）'

  return enabledRows
    .map((item) => {
      const name = item.name.trim()
      const desc = item.desc.trim()
      if (!withComponent) {
        return `- ${name}${desc ? `：${desc}` : ''}`
      }

      const component = item.component.trim() || 'Input'
      return `- ${name}：${component}${desc ? `（${desc}）` : ''}`
    })
    .join('\n')
}

const buildActionLines = (formRoute: string, actions: ActionType[]) => {
  const lines: string[] = []
  if (actions.includes('add')) lines.push(`- 新建：跳转 ${formRoute}?mode=add`)
  if (actions.includes('edit')) lines.push(`- 编辑：跳转 ${formRoute}?mode=modify&id=<id>`)
  if (actions.includes('view')) lines.push(`- 查看：跳转 ${formRoute}?mode=readonly&id=<id>`)
  lines.push('- 列表内不使用 Drawer 做编辑')
  return lines.join('\n')
}

type EditableListProps = {
  title: string
  rows: RowItem[]
  onChange: (next: RowItem[]) => void
  withComponent: boolean
  descriptionLabel: string
}

const EditableList = ({
  title,
  rows,
  onChange,
  withComponent,
  descriptionLabel,
}: EditableListProps) => {
  const updateRow = (id: string, patch: Partial<RowItem>) => {
    onChange(rows.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  const addRow = () => {
    onChange([
      ...rows,
      {
        id: nextId(),
        enabled: true,
        name: '',
        component: withComponent ? 'Input' : '',
        desc: '',
      },
    ])
  }

  return (
    <Card
      size="small"
      title={title}
      extra={
        <Button type="link" icon={<PlusOutlined />} onClick={addRow}>
          新增
        </Button>
      }
    >
      <Flex vertical gap={8}>
        {rows.map((item) => (
          <Space key={item.id} className={'flex'}>
            <Checkbox
              checked={item.enabled}
              onChange={(event) => updateRow(item.id, { enabled: event.target.checked })}
              style={{ minWidth: 40, paddingInline: 8 }}
            />
            <Input
              className={'flex-grow'}
              placeholder="字段名称"
              value={item.name}
              onChange={(event) => updateRow(item.id, { name: event.target.value })}
            />
            {withComponent ? (
              <Select
                className={'flex-grow'}
                style={{ minWidth: 180 }}
                value={item.component || 'Input'}
                options={componentOptions.map((label) => ({ label, value: label }))}
                onChange={(value) => updateRow(item.id, { component: value })}
              />
            ) : null}
            <Input
              className={'flex-grow'}
              placeholder={descriptionLabel}
              value={item.desc}
              onChange={(event) => updateRow(item.id, { desc: event.target.value })}
            />
          </Space>
        ))}
      </Flex>
    </Card>
  )
}

export const ListPromptGeneratorPage = () => {
  const [bizName, setBizName] = useState('年级管理')
  const [apiDoc, setApiDoc] = useState('docs/api/api.md')
  const [goal, setGoal] = useState('完成年级管理列表页与年级表单页')
  const [formRoute, setFormRoute] = useState('/dev/base-data/grade/form')

  const [actions, setActions] = useState<ActionType[]>(['add', 'edit', 'view'])

  const [searchRows, setSearchRows] = useState<RowItem[]>(defaultSearchRows)
  const [displayRows, setDisplayRows] = useState<RowItem[]>(defaultDisplayRows)
  const [formRows, setFormRows] = useState<RowItem[]>(defaultFormRows)

  const [apiGet, setApiGet] = useState('列表查询接口：GET /api/v1/grades')
  const [apiPost, setApiPost] = useState('表单新增接口：POST /api/v1/grades')
  const [apiPut, setApiPut] = useState('表单更新接口：PUT /api/v1/grades/{id}')
  const [apiPatch, setApiPatch] = useState('更新状态接口：PATCH /api/v1/grades/{id}/status')

  const [deleteRule, setDeleteRule] = useState(
    '列表中只要展示出来的记录都允许删除（停用状态也可删）'
  )
  const [paginationRule, setPaginationRule] = useState(
    '与 /dev/list/table 一致；必须有跳页和每页条数切换；样式保持一致'
  )

  const generatedPrompt = useMemo(() => {
    const normalizedBizName = bizName.trim() || '业务'
    const normalizedApiDoc = apiDoc.trim() || 'docs/api/api.md'
    const normalizedGoal =
      goal.trim() || `完成${normalizedBizName}列表页与${normalizedBizName}表单页`
    const normalizedFormRoute = formRoute.trim() || '/dev/base-data/form'

    return `在当前项目实现【${normalizedBizName}】相关页面，请严格遵守 AGENTS.md（含 BaseData Defaults）与 ${normalizedApiDoc}

目标：
- ${normalizedGoal}
- 列表页 UI/交互同构 /dev/list/table
- 表单页根据字段数量选择 UI/交互同构 /dev/form/basic-form 或 /dev/form/advanced-form
- 表单字段按我指定组件实现

交互要求：
${buildActionLines(normalizedFormRoute, actions)}

搜索表单字段组件（固定）：
${formatRows(searchRows, true)}

表单显示项：
${formatRows(displayRows, false)}

表单字段组件（固定）：
${formatRows(formRows, true)}

接口要求（严格按文档）：
- ${apiGet.trim()}
- ${apiPost.trim()}
- ${apiPut.trim()}
- ${apiPatch.trim()}

文案要求：
- 仅用户语义
- 禁止暴露后端实现细节

删除规则：
- ${deleteRule.trim()}

分页要求：
- ${paginationRule.trim()}

改动边界：
- 只改与本功能直接相关文件
- 不改原有 Dev 菜单组和其他无关页面行为

验收：
- bun run lint 通过
- bun run typecheck 通过
- 相关测试通过`
  }, [
    actions,
    apiDoc,
    apiGet,
    apiPatch,
    apiPost,
    apiPut,
    bizName,
    deleteRule,
    displayRows,
    formRoute,
    formRows,
    goal,
    paginationRule,
    searchRows,
  ])

  const copyPrompt = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt)
      void message.success('已复制提示词')
    } catch {
      void message.error('复制失败，请手动复制')
    }
  }, [generatedPrompt])

  return (
    <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
      <Card>
        <Typography.Title level={4} style={{ marginBottom: 8 }}>
          列表提示词生成
        </Typography.Title>
        <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
          配置列表页和表单页的交互、字段、组件与说明，自动拼装统一提示词。
        </Typography.Paragraph>
      </Card>

      <Card size="small" title="基础配置">
        <Row gutter={[12, 12]}>
          <Col xs={24} md={12}>
            <Input
              prefix={'业务名称：'}
              value={bizName}
              onChange={(event) => setBizName(event.target.value)}
            />
          </Col>
          <Col xs={24} md={12}>
            <Input
              prefix={'API 文档路径：'}
              value={apiDoc}
              onChange={(event) => setApiDoc(event.target.value)}
            />
          </Col>
          <Col xs={24} md={12}>
            <Input
              prefix={'目标描述：'}
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
            />
          </Col>
          <Col xs={24} md={12}>
            <Input
              prefix={'表单路由前缀：'}
              value={formRoute}
              onChange={(event) => setFormRoute(event.target.value)}
            />
          </Col>
        </Row>
      </Card>

      <Card size="small" title="交互按钮选择">
        <Checkbox.Group
          options={[
            { label: '新增', value: 'add' },
            { label: '编辑', value: 'edit' },
            { label: '查看', value: 'view' },
          ]}
          value={actions}
          onChange={(values) => setActions(values as ActionType[])}
        />
      </Card>

      <EditableList
        title="搜索表单字段"
        rows={searchRows}
        onChange={setSearchRows}
        withComponent
        descriptionLabel="字段附加描述"
      />

      <EditableList
        title="表单显示项"
        rows={displayRows}
        onChange={setDisplayRows}
        withComponent={false}
        descriptionLabel="显示项描述"
      />

      <EditableList
        title="表单字段"
        rows={formRows}
        onChange={setFormRows}
        withComponent
        descriptionLabel="字段附加描述"
      />

      <Card size="small" title="接口与规则">
        <Row gutter={[12, 12]}>
          <Col xs={24} md={12}>
            <Input value={apiGet} onChange={(event) => setApiGet(event.target.value)} />
          </Col>
          <Col xs={24} md={12}>
            <Input value={apiPost} onChange={(event) => setApiPost(event.target.value)} />
          </Col>
          <Col xs={24} md={12}>
            <Input value={apiPut} onChange={(event) => setApiPut(event.target.value)} />
          </Col>
          <Col xs={24} md={12}>
            <Input value={apiPatch} onChange={(event) => setApiPatch(event.target.value)} />
          </Col>
          <Col xs={24} md={12}>
            <Typography.Text>删除规则</Typography.Text>
            <TextArea
              value={deleteRule}
              onChange={(event) => setDeleteRule(event.target.value)}
              rows={3}
            />
          </Col>
          <Col xs={24} md={12}>
            <Typography.Text>分页要求</Typography.Text>
            <TextArea
              value={paginationRule}
              onChange={(event) => setPaginationRule(event.target.value)}
              rows={3}
            />
          </Col>
        </Row>
      </Card>

      <Card size="small" title="生成结果">
        <Button onClick={() => void copyPrompt()}>复制结果</Button>
        <Divider style={{ marginBlock: 12 }} />
        <TextArea aria-label="生成提示词结果" value={generatedPrompt} rows={22} readOnly />
      </Card>
    </Space>
  )
}
