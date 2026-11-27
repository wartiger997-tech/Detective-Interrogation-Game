import { defineConfig, devices } from "@playwright/test";

/**
 * E2E runs in scripted mode (no LLM key) so it is fast and deterministic.
 * The engine, guardrails, and case integrity are covered by Vitest.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 13"], browserName: "chromium" } },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      FORCE_MEMORY_STORE: "true",
      OPENROUTER_API_KEY: "",
    },
  },
});