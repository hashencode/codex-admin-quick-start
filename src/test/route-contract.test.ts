import { describe, expect, it } from '@rstest/core'
import { routeContracts } from '../contracts/route-contract'
import { validateRouteContracts } from '../contracts/validate-route-contracts'

describe('route contracts', () => {
  it('should pass validation for the default template set', () => {
    expect(validateRouteContracts(routeContracts)).toEqual([])
  })

  it('should report duplicate keys', () => {
    const duplicated = [
      ...routeContracts,
      {
        ...routeContracts[0],
        path: '/duplicate',
      },
    ]

    const issues = validateRouteContracts(duplicated)
    expect(issues.some((issue) => issue.code === 'ROUTE_CONTRACT_DUPLICATE_KEY')).toBe(true)
  })
})
