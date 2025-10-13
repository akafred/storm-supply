import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import istanbul from 'vite-plugin-istanbul'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    // Instrument code for coverage collection when E2E_COVERAGE is set
    istanbul({
      include: 'src/*',
      exclude: ['node_modules', 'e2e/', 'src/**/*.spec.ts'],
      extension: ['.js', '.ts', '.vue'],
      requireEnv: false, // Always instrument in dev, check E2E_COVERAGE in fixture
      forceBuildInstrument: false,
      cypress: false,
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
})
