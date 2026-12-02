import { defineConfig } from 'vitest/config'

/**
 * Vitest configuration for Node-based unit and PostgreSQL integration tests.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    testTimeout: 20000,
    fileParallelism: false,
  },
})
