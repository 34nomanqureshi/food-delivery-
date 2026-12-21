import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock ResizeObserver for Recharts / responsive components in jsdom
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock WebSocket cleanly in unit tests
global.WebSocket = vi.fn(() => ({
  close: vi.fn(),
  send: vi.fn(),
  readyState: 1,
}));
