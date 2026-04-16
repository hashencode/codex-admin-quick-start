import { Button, Card, Result } from 'antd'
import { useNavigate } from 'react-router-dom'

export const ForbiddenPage = () => {
  const navigate = useNavigate()

  return (
    <Card variant="borderless">
      <Result
        status="403"
        title="403"
        subTitle="Sorry, you are not authorized to access this page."
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            Back to home
          </Button>
        }
      />
    </Card>
  )
}
