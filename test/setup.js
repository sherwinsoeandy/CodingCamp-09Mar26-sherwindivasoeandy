/**
 * Test setup file for Vitest
 * Configures global test environment and mocks
 */

import { vi } from 'vitest';

// Reset localStorage before each test
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});
