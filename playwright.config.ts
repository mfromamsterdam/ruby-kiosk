import { defineConfig } from '@playwright/test'

// Two projects:
// - "unit": plain logic tests (journey rules, data, translations). No browser.
// - "ipad": the real app in WebKit (Safari's engine) at the iPad Air 11" size.
//
// First time on a new machine: `npx playwright install webkit`.
// PW_CHANNEL=chrome runs the e2e tests in installed Chrome instead.
const channel = process.env.PW_CHANNEL

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'unit',
      testDir: './tests/unit',
    },
    {
      name: 'ipad',
      testDir: './tests/e2e',
      use: {
        browserName: channel ? 'chromium' : 'webkit',
        ...(channel ? { channel } : {}),
        viewport: { width: 820, height: 1180 },
        deviceScaleFactor: 2,
        hasTouch: true,
        isMobile: channel ? false : true,
      },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
