import { fileURLToPath } from 'node:url'
import { mergeConfig, defineConfig, configDefaults } from 'vitest/config'
import viteConfig from './vite.config'
import { VitestReporter } from 'tdd-guard-vitest'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      exclude: [...configDefaults.exclude, 'e2e/**'],
      root: fileURLToPath(new URL('./', import.meta.url)),
      reporters: [
        'default',
        new VitestReporter(process.cwd()),
      ],
      coverage: {
        provider: 'v8',
        reporter: ['text', 'lcov', 'html'],
        reportsDirectory: './coverage',
        exclude: [
          ...configDefaults.exclude,
          'e2e/**',
          '**/*.config.{js,ts}',
          '**/dist/**',
        ],
      },
    },
  }),
)
