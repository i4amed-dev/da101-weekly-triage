import { defineConfig } from '@playwright/test'

const external = process.env.DEMO_URL
const local = 'http://127.0.0.1:4173/'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  reporter: 'list',
  workers: 1,
  use: {
    baseURL: external || local,
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    viewport: { width: 1280, height: 720 },
    timezoneId: 'America/Los_Angeles',
  },
  webServer: external ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: local,
    reuseExistingServer: true,
  },
})
