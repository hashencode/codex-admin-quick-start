import { Button, Card, Result } from 'antd'
import { Link } from 'react-router-dom'

export const ResultFailPage = () => {
  return (
    <Card>
      <Result
        status="error"
        title="Submission Failed"
        subTitle="The current request failed validation. Please check route contract and permission key."
        extra={[
          <Button key="retry" type="primary">
            <Link to="/form/basic-form">Retry form</Link>
          </Button>,
          <Button key="help">
            <Link to="/exception/500">View troubleshooting</Link>
          </Button>,
        ]}
      />
    </Card>
  )
}
