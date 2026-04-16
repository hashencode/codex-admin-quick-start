import { setupWorker } from 'msw/browser'
import { templateHandlers } from './handlers/template-handlers'

const worker = setupWorker(...templateHandlers)

export const enableMocking = async () => {
  await worker.start({
    onUnhandledRequest: 'bypass',
  })
}
