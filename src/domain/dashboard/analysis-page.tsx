import { ArrowDownOutlined, ArrowUpOutlined, InfoCircleOutlined } from '@ant-design/icons'
import {
  Button,
  Card,
  Col,
  DatePicker,
  Divider,
  Row,
  Segmented,
  Space,
  Statistic,
  Table,
  Tooltip,
  Typography,
} from 'antd'
import dayjs from 'dayjs'
import ReactECharts from 'echarts-for-react'
import { useState } from 'react'
import { useAppSelector } from '../../store/hooks'

const rankingStores = Array.from({ length: 7 }).map((_, index) => ({
  rank: index + 1,
  name: `工专路 ${index + 1} 号店`,
  total: 323234 - index * 3260,
}))

const searchData = [
  { key: 1, keyword: 'Ant Design Pro', count: 12321, range: 12.3, down: false },
  { key: 2, keyword: 'Admin Layout', count: 11320, range: 8.2, down: false },
  { key: 3, keyword: 'Route Contract', count: 10620, range: 6.1, down: true },
  { key: 4, keyword: 'Permission Guard', count: 9920, range: 5.6, down: false },
  { key: 5, keyword: 'Analysis Dashboard', count: 9124, range: 4.3, down: false },
]

export const AnalysisPage = () => {
  const metrics = useAppSelector((state) => state.dashboard)
  const visitsData = metrics.weeklyVisits
  const onlineTrend = metrics.weeklyVisits.map((item, idx) => ({
    ...item,
    value: Math.max(300, Math.round(item.value * (0.8 + (idx % 3) * 0.05))),
  }))
  const [salesType, setSalesType] = useState<'all' | 'online' | 'stores'>('all')
  const [activeTime, setActiveTime] = useState<'today' | 'week' | 'month' | 'year'>('year')
  const [activeChartTab, setActiveChartTab] = useState<'sales' | 'views'>('sales')

  const salesOption = {
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: visitsData.map((item) => item.date),
      boundaryGap: true,
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#f0f2f5' } },
    },
    series: [
      {
        data: visitsData.map((item) => item.value),
        type: 'bar',
        barWidth: 26,
        itemStyle: { color: '#1677ff', borderRadius: [6, 6, 0, 0] },
      },
    ],
    grid: { left: 0, right: 0, top: 20, bottom: 20, containLabel: true },
  }

  const tinyAreaOption = {
    xAxis: { type: 'category', show: false, boundaryGap: false, data: visitsData.map((item) => item.date) },
    yAxis: { type: 'value', show: false },
    series: [
      {
        data: visitsData.map((item) => item.value),
        type: 'line',
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#7c3aed', width: 2 },
        areaStyle: { color: 'rgba(124, 58, 237, 0.15)' },
      },
    ],
    grid: { left: 0, right: 0, top: 0, bottom: 0 },
  }

  const tinyBarOption = {
    xAxis: { type: 'category', show: false, boundaryGap: true, data: visitsData.map((item) => item.date) },
    yAxis: { type: 'value', show: false },
    series: [
      {
        data: visitsData.map((item) => item.value),
        type: 'bar',
        itemStyle: { color: '#1677ff' },
        barWidth: '55%',
      },
    ],
    grid: { left: 0, right: 0, top: 0, bottom: 0 },
  }

  const onlineAreaOption = {
    xAxis: { type: 'category', show: false, boundaryGap: false, data: onlineTrend.map((item) => item.date) },
    yAxis: { type: 'value', show: false },
    series: [
      {
        data: onlineTrend.map((item) => item.value),
        type: 'line',
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#1677ff', width: 2 },
        areaStyle: { color: 'rgba(22, 119, 255, 0.15)' },
      },
    ],
    grid: { left: 0, right: 0, top: 0, bottom: 0 },
  }

  const pieSource =
    salesType === 'all'
      ? [
          { value: 4544, name: '家用电器' },
          { value: 3321, name: '食用酒水' },
          { value: 3113, name: '个护健康' },
          { value: 2341, name: '服饰箱包' },
        ]
      : salesType === 'online'
        ? [
            { value: 3120, name: '线上支付' },
            { value: 2440, name: '小程序' },
            { value: 1900, name: '官网渠道' },
          ]
        : [
            { value: 2920, name: '门店收银' },
            { value: 2100, name: '会员活动' },
            { value: 1600, name: '线下团购' },
          ]

  const proportionOption = {
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: ['48%', '72%'],
        data: pieSource,
        label: { formatter: '{b}: {c}' },
      },
    ],
  }

  return (
    <div className="space-y-4">
      <Row gutter={[24, 16]}>
        <Col xs={24} sm={12} xl={6} className="flex">
          <Card
            className="w-full [&_.ant-card-body]:!flex [&_.ant-card-body]:!min-h-[188px] [&_.ant-card-body]:!flex-col [&_.ant-card-body]:!px-5 [&_.ant-card-body]:!py-[18px] [&_.ant-card-head]:!px-5 [&_.ant-statistic-title]:!text-[#667085]"
            variant="borderless"
            title={
              <Space size={6}>
                总销售额
                <Tooltip title="指标说明">
                  <InfoCircleOutlined />
                </Tooltip>
              </Space>
            }
          >
            <div className="flex flex-grow flex-col">
              <div className={'flex-grow flex flex-col justify-between'}>
                <Statistic value={126560} precision={0} prefix="¥" />
                <div className="mt-2 flex gap-3.5 text-[13px] text-black/65">
                  <span>
                    周同比 <ArrowUpOutlined className="text-green-600" /> 12%
                  </span>
                  <span>
                    日同比 <ArrowDownOutlined className="text-red-600" /> 11%
                  </span>
                </div>
              </div>

              <Divider className="!my-3" />
              <div>
                <span>日销售额 ￥12,423</span>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} xl={6} className="flex">
          <Card
            className="w-full [&_.ant-card-body]:!flex [&_.ant-card-body]:!min-h-[188px] [&_.ant-card-body]:!flex-col [&_.ant-card-body]:!px-5 [&_.ant-card-body]:!py-[18px] [&_.ant-card-head]:!px-5 [&_.ant-statistic-title]:!text-[#667085]"
            variant="borderless"
            title="访问量"
          >
            <div className="flex flex-grow flex-col">
              <div className={'flex-grow flex flex-col justify-between'}>
                <Statistic value={metrics.dailyActiveUsers} />
                <div>
                  <ReactECharts option={tinyAreaOption} style={{ height: 46 }} />
                </div>
              </div>
              <Divider className="!my-3" />
              <div>
                <span>日访问量 1,234</span>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} xl={6} className="flex">
          <Card
            className="w-full [&_.ant-card-body]:!flex [&_.ant-card-body]:!min-h-[188px] [&_.ant-card-body]:!flex-col [&_.ant-card-body]:!px-5 [&_.ant-card-body]:!py-[18px] [&_.ant-card-head]:!px-5 [&_.ant-statistic-title]:!text-[#667085]"
            variant="borderless"
            title="支付笔数"
          >
            <div className="flex flex-grow flex-col">
              <div className={'flex-grow flex flex-col justify-between'}>
                <Statistic value={6560} />
                <div>
                  <ReactECharts option={tinyBarOption} style={{ height: 46 }} />
                </div>
              </div>
              <Divider className="!my-3" />
              <div>
                <span>转化率 13.4%</span>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} xl={6} className="flex">
          <Card
            className="w-full [&_.ant-card-body]:!flex [&_.ant-card-body]:!min-h-[188px] [&_.ant-card-body]:!flex-col [&_.ant-card-body]:!px-5 [&_.ant-card-body]:!py-[18px] [&_.ant-card-head]:!px-5 [&_.ant-statistic-title]:!text-[#667085]"
            variant="borderless"
            title="运营活动效果"
          >
            <div className="flex flex-grow flex-col">
              <div className={'flex-grow flex flex-col justify-between'}>
                <Statistic value={metrics.healthScore} suffix="%" />
                <div>
                  <div className="flex w-full items-center gap-2.5">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#e5eefb]">
                      <div
                        className="h-full rounded-full bg-[linear-gradient(90deg,#1677ff,#52c41a)]"
                        style={{ width: `${metrics.healthScore}%` }}
                      />
                    </div>
                    <span className="text-sm text-black/65">{metrics.healthScore}%</span>
                  </div>
                </div>
              </div>
              <Divider className="!my-3" />
              <div>
                <span>目标达成率稳定上升</span>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Card
        className="[&_.ant-card-head]:border-b [&_.ant-card-head]:border-[#f0f0f0]"
        variant="borderless"
        tabList={[
          { key: 'sales', tab: '销售额' },
          { key: 'views', tab: '访问量' },
        ]}
        activeTabKey={activeChartTab}
        onTabChange={(key) => setActiveChartTab(key as 'sales' | 'views')}
        tabBarExtraContent={
          <Space className="hidden lg:inline-flex" size={8}>
            <Button
              type="text"
              className={activeTime === 'today' ? '!text-[#1677ff]' : '!text-[#3f3f46]'}
              onClick={() => setActiveTime('today')}
            >
              今日
            </Button>
            <Button
              type="text"
              className={activeTime === 'week' ? '!text-[#1677ff]' : '!text-[#3f3f46]'}
              onClick={() => setActiveTime('week')}
            >
              本周
            </Button>
            <Button
              type="text"
              className={activeTime === 'month' ? '!text-[#1677ff]' : '!text-[#3f3f46]'}
              onClick={() => setActiveTime('month')}
            >
              本月
            </Button>
            <Button
              type="text"
              className={activeTime === 'year' ? '!text-[#1677ff]' : '!text-[#3f3f46]'}
              onClick={() => setActiveTime('year')}
            >
              本年
            </Button>
            <DatePicker.RangePicker variant={'filled'} value={[dayjs().subtract(6, 'day'), dayjs()]} />
          </Space>
        }
      >
        <Row gutter={[48, 16]}>
          <Col xs={24} lg={16}>
            <ReactECharts option={salesOption} style={{ height: 300 }} />
          </Col>
          <Col xs={24} lg={8}>
            <Typography.Title level={5}>
              {activeChartTab === 'sales' ? '门店销售额排名' : '门店访问量排名'}
            </Typography.Title>
            <ul className="mt-2.5 list-none p-0">
              {rankingStores.map((item) => (
                <li key={item.rank} className="mt-4 flex items-center gap-2 text-[#1f2937]">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                      item.rank <= 3 ? 'bg-[#314659] text-white' : 'bg-[#eef2f7] text-[#344054]'
                    }`}
                  >
                    {item.rank}
                  </span>
                  <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap">
                    {item.name}
                  </span>
                  <span>
                    {(activeChartTab === 'sales'
                      ? item.total
                      : Math.round(item.total * 0.9)
                    ).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          </Col>
        </Row>
      </Card>

      <Row gutter={[24, 16]}>
        <Col xs={24} xl={12}>
          <Card title="线上热门搜索" variant="borderless">
            <Row gutter={[24, 16]}>
              <Col span={12}>
                <Statistic title="搜索用户数" value={12321} />
                <ReactECharts option={onlineAreaOption} style={{ height: 48 }} />
              </Col>
              <Col span={12}>
                <Statistic title="人均搜索次数" value={2.7} />
                <ReactECharts option={onlineAreaOption} style={{ height: 48 }} />
              </Col>
            </Row>
            <Table
              className="mt-6"
              size="small"
              rowKey="key"
              pagination={{ pageSize: 5 }}
              dataSource={searchData}
              columns={[
                { title: '排名', dataIndex: 'key', key: 'key', width: 72 },
                { title: '搜索关键词', dataIndex: 'keyword', key: 'keyword' },
                { title: '用户数', dataIndex: 'count', key: 'count' },
                {
                  title: '周涨幅',
                  dataIndex: 'range',
                  key: 'range',
                  render: (value: number, row: { down: boolean }) => (
                    <span className={row.down ? 'text-red-600' : 'text-green-600'}>
                      {row.down ? <ArrowDownOutlined /> : <ArrowUpOutlined />} {value}%
                    </span>
                  ),
                },
              ]}
            />
          </Card>
        </Col>

        <Col xs={24} xl={12}>
          <Card
            title="销售额类别占比"
            variant="borderless"
            extra={
              <Segmented
                value={salesType}
                onChange={(value) => setSalesType(value as 'all' | 'online' | 'stores')}
                options={[
                  { label: '全部渠道', value: 'all' },
                  { label: '线上', value: 'online' },
                  { label: '门店', value: 'stores' },
                ]}
              />
            }
          >
            <Typography.Text type="secondary">销售额</Typography.Text>
            <ReactECharts option={proportionOption} style={{ height: 340 }} />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
