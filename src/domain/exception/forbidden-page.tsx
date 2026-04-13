import { Result } from 'antd'

export const ForbiddenPage = () => {
  return (
    <Result
      status="403"
      title="403"
      subTitle="No permission to access this page. Switch role in sandbox or request policy update."
    />
  )
}
