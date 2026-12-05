import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  workers: 1,
  use: {
    channel: "chrome",
    baseURL: "http://127.0.0.1:5174",
  },
  webServer: [
    {
      command:
        "uv run uvicorn backend.app.main:app --host 127.0.0.1 --port 8100",
      env: {
        TO_DB_PATH: "data/e2e.db",
        TO_RESET_ON_START: "1",
      },
      url: "http://127.0.0.1:8100/api/meta",
      reuseExistingServer: false,
    },
    {
      command:
        "npm run dev --workspace frontend -- --port 5174 --strictPort",
      env: {
        VITE_API_TARGET: "http://127.0.0.1:8100",
      },
      url: "http://127.0.0.1:5174",
      reuseExistingServer: false,
    },
  ],
});
