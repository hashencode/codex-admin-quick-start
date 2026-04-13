import type { RouteContract } from './route-contract'

export type ContractIssue = {
  code: 'ROUTE_CONTRACT_DUPLICATE_KEY' | 'ROUTE_CONTRACT_DUPLICATE_PATH' | 'ROUTE_CONTRACT_INVALID'
  message: string
}

export const validateRouteContracts = (contracts: RouteContract[]): ContractIssue[] => {
  const issues: ContractIssue[] = []
  const keySet = new Set<string>()
  const pathSet = new Set<string>()

  for (const contract of contracts) {
    if (!contract.key || !contract.path || !contract.title || !contract.permission) {
      issues.push({
        code: 'ROUTE_CONTRACT_INVALID',
        message: `Route ${contract.key || 'unknown'} has missing required fields`,
      })
      continue
    }

    if (keySet.has(contract.key)) {
      issues.push({
        code: 'ROUTE_CONTRACT_DUPLICATE_KEY',
        message: `Duplicate route key: ${contract.key}`,
      })
    }

    if (pathSet.has(contract.path)) {
      issues.push({
        code: 'ROUTE_CONTRACT_DUPLICATE_PATH',
        message: `Duplicate route path: ${contract.path}`,
      })
    }

    keySet.add(contract.key)
    pathSet.add(contract.path)
  }

  return issues
}
