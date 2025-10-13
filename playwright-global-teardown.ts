import { FullConfig } from '@playwright/test'

/* eslint-disable @typescript-eslint/no-unused-vars */
async function globalTeardown(_config: FullConfig) {
  console.log('\n📊 Generating e2e coverage report...')
}

export default globalTeardown
