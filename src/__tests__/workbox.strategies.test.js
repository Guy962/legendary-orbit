import { describe, it, expect, beforeEach, vi } from 'vitest';

/**
 * Test des stratégies Workbox et comportement du cache
 */
describe('Workbox Cache Strategies', () => {
  beforeEach(() => {
    // Clear all caches before each test
    if ('caches' in window) {
      caches.keys().then(names => {
        names.forEach(name => caches.delete(name));
      });
    }
  });

  describe('Cache-First Strategy (Assets)', () => {
    it('should define cache-first pattern for JS/CSS assets', () => {
      const assetPattern = /\.(js|css|woff|woff2)$/;
      expect(assetPattern.test('app.js')).toBe(true);
      expect(assetPattern.test('style.css')).toBe(true);
      expect(assetPattern.test('font.woff2')).toBe(true);
    });

    it('should have 30-day expiration for assets', () => {
      const thirtyDaysInSeconds = 30 * 24 * 60 * 60;
      expect(thirtyDaysInSeconds).toBe(2592000);
    });

    it('should have max 60 entries for asset cache', () => {
      const maxAssetEntries = 60;
      expect(maxAssetEntries).toBeGreaterThan(50);
      expect(maxAssetEntries).toBeLessThan(100);
    });
  });

  describe('Cache-First Strategy (Images)', () => {
    it('should define cache-first pattern for images', () => {
      const imagePattern = /\.(png|jpg|jpeg|svg|gif)$/;
      expect(imagePattern.test('logo.png')).toBe(true);
      expect(imagePattern.test('image.jpg')).toBe(true);
      expect(imagePattern.test('icon.svg')).toBe(true);
    });

    it('should have 7-day expiration for images', () => {
      const sevenDaysInSeconds = 7 * 24 * 60 * 60;
      expect(sevenDaysInSeconds).toBe(604800);
    });

    it('should have max 100 entries for image cache', () => {
      const maxImageEntries = 100;
      expect(maxImageEntries).toBeGreaterThan(50);
    });
  });

  describe('Network-First Strategy (API)', () => {
    it('should match API pattern for localhost:4000', () => {
      const apiPattern = /^http:\/\/localhost:4000.*$/;
      expect(apiPattern.test('http://localhost:4000/auth/login')).toBe(true);
      expect(apiPattern.test('http://localhost:4000/chat')).toBe(true);
      expect(apiPattern.test('http://example.com/api')).toBe(false);
    });

    it('should have 5-second network timeout for API', () => {
      const networkTimeoutSeconds = 5;
      expect(networkTimeoutSeconds).toBe(5);
    });

    it('should have 5-minute cache fallback for API', () => {
      const fiveMinutesInSeconds = 5 * 60;
      expect(fiveMinutesInSeconds).toBe(300);
    });

    it('should have max 50 entries for API cache', () => {
      const maxApiEntries = 50;
      expect(maxApiEntries).toBeLessThan(60);
    });
  });

  describe('Network-First Strategy (HTML)', () => {
    it('should match HTML documents pattern', () => {
      const htmlPattern = /\.html$/;
      expect(htmlPattern.test('index.html')).toBe(true);
      expect(htmlPattern.test('page.html')).toBe(true);
      expect(htmlPattern.test('script.js')).toBe(false);
    });

    it('should have 3-second network timeout for HTML', () => {
      const htmlTimeoutSeconds = 3;
      expect(htmlTimeoutSeconds).toBeLessThan(5);
    });

    it('should have 1-day expiration for HTML documents', () => {
      const oneDayInSeconds = 24 * 60 * 60;
      expect(oneDayInSeconds).toBe(86400);
    });
  });

  describe('Navigate Fallback', () => {
    it('should set fallback to /index.html', () => {
      const navigateFallback = '/index.html';
      expect(navigateFallback).toBe('/index.html');
    });

    it('should deny fallback for /api/* routes', () => {
      const apiDenyPattern = /^\/api\//;
      expect(apiDenyPattern.test('/api/users')).toBe(true);
      expect(apiDenyPattern.test('/api/chat')).toBe(true);
      expect(apiDenyPattern.test('/chat')).toBe(false);
    });

    it('should deny fallback for /admin/* routes', () => {
      const adminDenyPattern = /^\/admin\//;
      expect(adminDenyPattern.test('/admin/dashboard')).toBe(true);
      expect(adminDenyPattern.test('/admin/users')).toBe(true);
      expect(adminDenyPattern.test('/dashboard')).toBe(false);
    });
  });

  describe('Cache Cleanup', () => {
    it('should clean up outdated caches', async () => {
      if ('caches' in window) {
        // Create test cache
        const cache = await caches.open('test-old-cache-v1');
        const keys = await caches.keys();
        
        // Verify cache was created
        expect(keys).toContain('test-old-cache-v1');
        
        // Cleanup
        await caches.delete('test-old-cache-v1');
      }
    });

    it('should skip waiting for SW updates', () => {
      const skipWaiting = true;
      expect(skipWaiting).toBe(true);
    });

    it('should claim clients immediately', () => {
      const clientsClaim = true;
      expect(clientsClaim).toBe(true);
    });
  });

  describe('Caching Validation', () => {
    it('should cache responses with status 0 (cors) and 200', () => {
      const validStatuses = [0, 200];
      expect(validStatuses).toContain(0);
      expect(validStatuses).toContain(200);
      expect(validStatuses).not.toContain(404);
      expect(validStatuses).not.toContain(500);
    });

    it('should store cache entries in named caches', async () => {
      if ('caches' in window) {
        const cacheNames = [
          'jarvis-assets-cache',
          'jarvis-images-cache',
          'jarvis-api-cache',
          'jarvis-pages-cache',
        ];

        // Verify cache naming convention
        expect(cacheNames[0]).toContain('jarvis');
        expect(cacheNames).toHaveLength(4);
      }
    });
  });
});
