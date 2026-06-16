import type { Config } from "jest";

const integrationConfig: Config = {
  extensionsToTreatAsEsm: [".ts"],
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        useESM: true,
      },
    ],
  },
  preset: "ts-jest/presets/default-esm",
  testEnvironment: "node",
  clearMocks: true,
  testMatch: ["**/*.integration.test.ts"],
  // Integration tests share one DB; setup.ts truncates all tables in beforeEach.
  // Parallel workers cause cross-suite races (one file wipes another's seeded data).
  maxWorkers: 1,
  globalSetup: "<rootDir>/src/test/globalSetup.ts",
  globalTeardown: "<rootDir>/src/test/globalTeardown.ts",
  setupFiles: ["<rootDir>/jest.setup.ts"],
  setupFilesAfterEnv: ["<rootDir>/src/test/setup.ts"],
  testTimeout: 30000,
};

export default integrationConfig;
