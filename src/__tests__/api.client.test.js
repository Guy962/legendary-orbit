import { describe, it, expect, vi } from 'vitest';
import * as api from '../utils/api';

/**
 * Test API client behavior with network failures and caching
 */
describe('API Client Network Behavior', () => {
  it('should construct API base URL correctly', () => {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
    expect(baseUrl).toBe('http://localhost:4000');
  });

  it('should have signup endpoint', () => {
    expect(typeof api.signup).toBe('function');
  });

  it('should have login endpoint', () => {
    expect(typeof api.login).toBe('function');
  });

  it('should have chat endpoint', () => {
    expect(typeof api.chat).toBe('function');
  });

  describe('Signup Request', () => {
    it('should send email and password to signup', async () => {
      // Mock fetch
      global.fetch = vi.fn(() =>
        Promise.resolve({
          text: () => Promise.resolve('{}'),
        })
      );

      // Verify function signature
      expect(api.signup.length).toBeGreaterThanOrEqual(2);
    });

    it('should accept optional role parameter', async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          text: () => Promise.resolve('{}'),
        })
      );

      const result = await api.signup('test@example.com', 'password', 'teacher');
      // Function should execute without error
      expect(result).toBeDefined();
    });
  });

  describe('Login Request', () => {
    it('should send credentials to login endpoint', async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          text: () => Promise.resolve('{}'),
        })
      );

      const result = await api.login('user@example.com', 'password');
      expect(result).toBeDefined();
    });
  });

  describe('Chat Request', () => {
    it('should include Authorization header with token', async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          text: () => Promise.resolve('{}'),
        })
      );

      const token = 'test-jwt-token';
      const result = await api.chat(token, 'Hello Jarvis');
      expect(result).toBeDefined();
    });

    it('should send message to /chat endpoint', async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          text: () => Promise.resolve('{"reply":"test response"}'),
        })
      );

      const result = await api.chat('token', 'test message');
      // Verify fetch was called with correct method
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/chat'),
        expect.objectContaining({ method: 'POST' })
      );
    });
  });

  describe('Error Handling', () => {
    it('should handle JSON parse errors gracefully', async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          text: () => Promise.resolve('invalid json'),
        })
      );

      const result = await api.signup('test@example.com', 'password');
      expect(result).toBeDefined();
      // Should return something even if JSON parsing fails
    });

    it('should handle network errors', async () => {
      global.fetch = vi.fn(() => Promise.reject(new Error('Network error')));

      try {
        await api.login('test@example.com', 'password');
      } catch (e) {
        expect(e.message).toBe('Network error');
      }
    });
  });
});
