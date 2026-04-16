import { DingdingOutlined } from '@ant-design/icons'
import { Button, Card, Descriptions, Result, Steps } from 'antd'
import { Link } from 'react-router-dom'

const processItems = [
  {
    title: '创建项目',
    description: (
      <div className="text-xs leading-[1.5] text-[#667085]">
        <div>
          曲丽丽 <DingdingOutlined style={{ marginLeft: 8, color: '#00a0e9' }} />
        </div>
        <div>2026-04-13 10:32</div>
      </div>
    ),
  },
  {
    title: '部门初审',
    description: (
      <div className="text-xs leading-[1.5] text-[#667085]">
        <div>
          周毛毛 <DingdingOutlined style={{ marginLeft: 8, color: '#00a0e9' }} />
          <a className="ml-2">催一下</a>
        </div>
      </div>
    ),
  },
  { title: '财务复核' },
  { title: '完成' },
]

export const ResultSuccessPage = () => {
  return (
    <Card variant="borderless">
      <Result
        status="success"
        title="提交成功"
        subTitle="提交结果页用于反馈一系列操作任务的处理结果，如果只是简单操作，使用 Message 全局提示即可。"
        extra={[
          <Button key="list" type="primary">
            <Link to="/list/table">返回列表</Link>
          </Button>,
          <Button key="profile">
            <Link to="/profile/basic">查看项目</Link>
          </Button>,
          <Button key="print">打印</Button>,
        ]}
      >
        <Descriptions title="项目名称" className="mb-4">
          <Descriptions.Item label="项目 ID">23421</Descriptions.Item>
          <Descriptions.Item label="负责人">曲丽丽</Descriptions.Item>
          <Descriptions.Item label="生效时间">2026-04-13 ~ 2027-04-13</Descriptions.Item>
        </Descriptions>

        <Steps progressDot current={1} items={processItems} />
      </Result>
    </Card>
  )
}
