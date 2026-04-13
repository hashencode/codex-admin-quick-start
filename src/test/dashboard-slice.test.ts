import { describe, expect, it } from '@rstest/core'
import { dashboardReducer, refreshMetrics, setDailyActiveUsers } from '../store/dashboard-slice'

describe('dashboard slice', () => {
  it('sets daily active users', () => {
    const next = dashboardReducer(undefined, setDailyActiveUsers(2000))
    expect(next.dailyActiveUsers).toBe(2000)
  })

  it('refreshes metrics without breaking bounds', () => {
    const next = dashboardReducer(undefined, refreshMetrics())
    expect(next.dailyActiveUsers).toBeGreaterThan(0)
    expect(next.conversionRate).toBeGreaterThan(0)
    expect(next.meanResponseMs).toBeGreaterThan(0)
  })
})
