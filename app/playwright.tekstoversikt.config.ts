import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:5174/tekstoversikt/";

export default defineConfig({
  testDir: "./tests/tekstoversikt",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["line"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command:
      "yarn build:tekstoversikt && yarn vite preview --config vite.tekstoversikt.config.ts --port 5174 --strictPort",
    url: baseURL,
    env: { TEKSTOVERSIKT_BASE: "/tekstoversikt/" },
    reuseExistingServer: false,
  },
});
