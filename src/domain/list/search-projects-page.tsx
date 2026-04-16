import { ClockCircleOutlined } from '@ant-design/icons'
import { Avatar, Card, Col, Form, List, Row, Select, Tag, Typography } from 'antd'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { useMemo, useState } from 'react'

dayjs.extend(relativeTime)

const { CheckableTag } = Tag

type ProjectItem = {
  id: string
  title: string
  cover: string
  subDescription: string
  updatedAt: string
  members: { name: string; avatar: string }[]
  category: string
  rate: 'good' | 'normal'
  author: string
}

const projectData: ProjectItem[] = [
  {
    id: '1',
    title: 'Alipay',
    cover: 'https://gw.alipayobjects.com/zos/rmsportal/uMfMFlvUuceEyPpotzlq.png',
    subDescription: '那是一种内在的东西，他们到达不了，也无法触及的',
    updatedAt: dayjs().subtract(2, 'hour').toISOString(),
    members: [
      { name: '付晓晓', avatar: 'https://xsgames.co/randomusers/avatar.php?g=female' },
      { name: '曲丽丽', avatar: 'https://xsgames.co/randomusers/avatar.php?g=male' },
      { name: '林东东', avatar: 'https://xsgames.co/randomusers/avatar.php?g=female' },
    ],
    category: 'design',
    rate: 'good',
    author: 'lisa',
  },
  {
    id: '2',
    title: 'Angular',
    cover: 'https://gw.alipayobjects.com/zos/rmsportal/uJdVVVqQyvMuuKNlLBbE.png',
    subDescription: '希望是一个好东西，也许是最好的，好东西是不会消亡的',
    updatedAt: dayjs().subtract(1, 'day').toISOString(),
    members: [
      { name: '周毛毛', avatar: 'https://xsgames.co/randomusers/avatar.php?g=male' },
      { name: '付晓晓', avatar: 'https://xsgames.co/randomusers/avatar.php?g=female' },
    ],
    category: 'analysis',
    rate: 'normal',
    author: 'lisa',
  },
  {
    id: '3',
    title: 'Ant Design',
    cover: 'https://gw.alipayobjects.com/zos/rmsportal/aJHvicDqRWIWzMfrKLPd.png',
    subDescription: '生命就像一盒巧克力，结果往往出人意料',
    updatedAt: dayjs().subtract(3, 'day').toISOString(),
    members: [
      { name: '林东东', avatar: 'https://xsgames.co/randomusers/avatar.php?g=female' },
      { name: '李宁', avatar: 'https://xsgames.co/randomusers/avatar.php?g=male' },
    ],
    category: 'research',
    rate: 'good',
    author: 'lisa',
  },
  {
    id: '4',
    title: 'ProComponents',
    cover: 'https://gw.alipayobjects.com/zos/rmsportal/ComBAopevLwENQdKWiIn.png',
    subDescription: '城镇中有那么多酒馆，她却偏偏走进了我的酒馆',
    updatedAt: dayjs().subtract(5, 'hour').toISOString(),
    members: [
      { name: '高天', avatar: 'https://xsgames.co/randomusers/avatar.php?g=male' },
      { name: '王昭君', avatar: 'https://xsgames.co/randomusers/avatar.php?g=female' },
      { name: '李宁', avatar: 'https://xsgames.co/randomusers/avatar.php?g=male' },
    ],
    category: 'development',
    rate: 'normal',
    author: 'wang',
  },
]

const categories = [
  { value: 'design', label: '设计语言' },
  { value: 'analysis', label: '分析' },
  { value: 'research', label: '研究' },
  { value: 'development', label: '开发' },
]

export const SearchProjectsPage = () => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [author, setAuthor] = useState<string | undefined>()
  const [rate, setRate] = useState<'good' | 'normal' | undefined>()

  const list = useMemo(() => {
    return projectData.filter((item) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(item.category)) return false
      if (author && item.author !== author) return false
      if (rate && item.rate !== rate) return false
      return true
    })
  }, [selectedCategories, author, rate])

  const toggleCategory = (value: string, checked: boolean) => {
    setSelectedCategories((prev) => (checked ? [...prev, value] : prev.filter((item) => item !== value)))
  }

  return (
    <div className="space-y-4">
      <Card variant="borderless" title="查询条件">
        <Form layout="vertical" requiredMark={false}>
          <Form.Item label="所属类目" className="!mb-4">
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <CheckableTag
                  key={category.value}
                  checked={selectedCategories.includes(category.value)}
                  onChange={(checked) => toggleCategory(category.value, checked)}
                >
                  {category.label}
                </CheckableTag>
              ))}
            </div>
          </Form.Item>

          <Row gutter={16}>
            <Col lg={8} md={12} xs={24}>
              <Form.Item label="作者" className="!mb-0">
                <Select
                  allowClear
                  placeholder="不限"
                  value={author}
                  onChange={setAuthor}
                  options={[
                    { label: '王昭君', value: 'wang' },
                    { label: '付晓晓', value: 'lisa' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col lg={8} md={12} xs={24}>
              <Form.Item label="好评度" className="!mb-0">
                <Select
                  allowClear
                  placeholder="不限"
                  value={rate}
                  onChange={(value) => setRate(value as 'good' | 'normal' | undefined)}
                  options={[
                    { label: '优秀', value: 'good' },
                    { label: '普通', value: 'normal' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>

      <List<ProjectItem>
        rowKey="id"
        grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 3, xl: 4, xxl: 4 }}
        dataSource={list}
        renderItem={(item) => (
          <List.Item>
            <Card className="[&_.ant-card-body]:!p-[18px]" hoverable cover={<img alt={item.title} src={item.cover} />}>
              <Card.Meta
                title={<a>{item.title}</a>}
                description={
                  <Typography.Paragraph ellipsis={{ rows: 2 }} className="!mb-0">
                    {item.subDescription}
                  </Typography.Paragraph>
                }
              />
              <div className="mt-3.5 flex items-center justify-between text-xs text-[#667085]">
                <span>
                  <ClockCircleOutlined /> {dayjs(item.updatedAt).fromNow()}
                </span>
                <Avatar.Group size="small">
                  {item.members.map((member) => (
                    <Avatar key={member.name} src={member.avatar} />
                  ))}
                </Avatar.Group>
              </div>
            </Card>
          </List.Item>
        )}
      />
    </div>
  )
}
