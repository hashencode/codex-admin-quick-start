import { Button, Card, Result } from 'antd'
import { useNavigate } from 'react-router-dom'

export const ServerErrorPage = () => {
  const navigate = useNavigate()

  return (
    <Card variant="borderless">
      <Result
        status="500"
        title="500"
        subTitle="Sorry, something went wrong."
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            Back Home
          </Button>
        }
      />
    </Card>
  )
}
