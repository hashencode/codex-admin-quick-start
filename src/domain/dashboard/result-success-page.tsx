import { Button, Card, Result } from 'antd'
import { Link } from 'react-router-dom'

export const ResultSuccessPage = () => {
  return (
    <Card>
      <Result
        status="success"
        title="Submission Successful"
        subTitle="Your admin template rollout request has been accepted."
        extra={[
          <Button key="back" type="primary">
            <Link to="/profile/basic">Go to profile</Link>
          </Button>,
          <Button key="list">
            <Link to="/list/table">Back to table query</Link>
          </Button>,
        ]}
      />
    </Card>
  )
}
