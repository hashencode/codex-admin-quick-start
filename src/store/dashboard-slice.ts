import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type VisitPoint = {
  date: string
  value: number
}

type DashboardState = {
  dailyActiveUsers: number
  conversionRate: number
  meanResponseMs: number
  adoptionRate: number
  contractCoverage: number
  healthScore: number
  weeklyVisits: VisitPoint[]
}

const initialState: DashboardState = {
  dailyActiveUsers: 1248,
  conversionRate: 13.4,
  meanResponseMs: 214,
  adoptionRate: 67,
  contractCoverage: 91,
  healthScore: 83,
  weeklyVisits: [
    { date: 'Mon', value: 980 },
    { date: 'Tue', value: 1120 },
    { date: 'Wed', value: 1080 },
    { date: 'Thu', value: 1230 },
    { date: 'Fri', value: 1290 },
    { date: 'Sat', value: 860 },
    { date: 'Sun', value: 940 },
  ],
}

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    refreshMetrics: (state) => {
      const delta = ((Math.random() * 8 - 4) / 10)
      state.dailyActiveUsers = Math.max(600, Math.round(state.dailyActiveUsers * (1 + delta / 10)))
      state.conversionRate = Number(Math.max(5, state.conversionRate + delta).toFixed(1))
      state.meanResponseMs = Math.max(120, Math.round(state.meanResponseMs * (1 - delta / 12)))
      state.adoptionRate = Math.min(100, Math.max(45, Math.round(state.adoptionRate + delta * 2)))
      state.contractCoverage = Math.min(100, Math.max(70, Math.round(state.contractCoverage + delta)))
      state.healthScore = Math.min(100, Math.max(60, Math.round(state.healthScore + delta)))
      state.weeklyVisits = state.weeklyVisits.map((point) => ({
        ...point,
        value: Math.max(500, Math.round(point.value * (1 + delta / 15))),
      }))
    },
    setDailyActiveUsers: (state, action: PayloadAction<number>) => {
      state.dailyActiveUsers = action.payload
    },
  },
})

export const { refreshMetrics, setDailyActiveUsers } = dashboardSlice.actions
export const dashboardReducer = dashboardSlice.reducer
