import { FullConfig } from '@playwright/test'
import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/* eslint-disable @typescript-eslint/no-unused-vars */
async function globalSetup(_config: FullConfig) {
  // Clear previous coverage data
  const coverageDir = path.join(__dirname, '.nyc_output')
  if (fs.existsSync(coverageDir)) {
    fs.rmSync(coverageDir, { recursive: true })
  }
  fs.mkdirSync(coverageDir, { recursive: true })

  // Clear coverage-e2e directory
  const reportDir = path.join(__dirname, 'coverage-e2e')
  if (fs.existsSync(reportDir)) {
    fs.rmSync(reportDir, { recursive: true })
  }
}

export default globalSetup
