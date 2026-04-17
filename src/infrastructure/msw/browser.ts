import { setupWorker } from 'msw/browser'
import { templateHandlers } from './handlers/template-handlers'

const worker = setupWorker(...templateHandlers)
let workerStartPromise: Promise<void> | null = null

export const enableMocking = async () => {
  if (!workerStartPromise) {
    workerStartPromise = worker
      .start({
        onUnhandledRequest: 'bypass',
      })
      .then(() => undefined)
  }

  await workerStartPromise
}
