import { Button, Result } from 'antd'
import { useNavigate } from 'react-router-dom'

export const ServerErrorPage = () => {
  const navigate = useNavigate()

  return (
    <Result
      status="500"
      title="500"
      subTitle="Server encountered an unexpected issue. Please retry or return to dashboard."
      extra={
        <Button type="primary" onClick={() => navigate('/')}>
          Back home
        </Button>
      }
    />
  )
}
