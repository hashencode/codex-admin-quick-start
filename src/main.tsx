import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import { AppRouter } from './routes'
import { AuthProvider } from './infrastructure/auth/auth-context'
import { ThemeProvider } from './shared/contexts/theme-context'
import './index.css'

dayjs.locale('zh-cn')

const bootstrap = async () => {
  if (__ENABLE_TEMPLATE_ROUTES__) {
    const currentPath = window.location.pathname
    const shouldEnableMsw = import.meta.env.DEV && (currentPath === '/dev' || currentPath.startsWith('/dev/'))

    if (shouldEnableMsw) {
      const { enableMocking } = await import('./infrastructure/msw/browser')
      await enableMocking()
    }
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ThemeProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </ThemeProvider>
    </StrictMode>
  )
}

void bootstrap()
