import { defineConfig, devices } from "@playwright/test"

/**
 * Runs against the development server by default. BASE_URL points the tests at
 * another copy, for example BASE_URL=http://localhost/robotic/ npm test
 */
const baseURL = process.env.BASE_URL ?? "http://localhost:3111/robotic/"

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 6,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "line",
  use: { baseURL, screenshot: "only-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], channel: "chromium", viewport: { width: 1440, height: 900 } } },
    { name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: "npx next dev -p 3111", url: baseURL, env: { BASE_PATH: "/robotic" }, reuseExistingServer: !process.env.CI, timeout: 120_000 },
})
