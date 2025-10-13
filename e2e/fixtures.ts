import { test as base } from '@playwright/test'
import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Only add coverage collection when E2E_COVERAGE is enabled
export const test = process.env.E2E_COVERAGE
  ? base.extend({
      autoCollectCoverage: [
        async ({ page }, use) => {
          await use()
          const coverage = await page.evaluate(() => (window as unknown as { __coverage__?: unknown }).__coverage__)
          if (coverage) {
            const coverageDir = path.join(__dirname, '..', '.nyc_output')
            fs.mkdirSync(coverageDir, { recursive: true })
            const timestamp = Date.now()
            const random = Math.random().toString(36).substring(7)
            fs.writeFileSync(
              path.join(coverageDir, `coverage-${timestamp}-${random}.json`),
              JSON.stringify(coverage)
            )
          }
        },
        { auto: true },
      ],
    })
  : base

export { expect } from '@playwright/test'
