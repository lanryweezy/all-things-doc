import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as backendService from '../services/backendService';

vi.mock('../services/backendService', () => ({
  getBackendUrl: vi.fn(),
}));

describe('apiCheck', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal('fetch', vi.fn());
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.mocked(backendService.getBackendUrl).mockReturnValue('http://localhost:8000');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  describe('checkBackendHealth', () => {
    it('returns true and caches the result when health check succeeds', async () => {
      const { checkBackendHealth } = await import('../services/apiCheck');
      (vi.mocked(fetch) as any).mockResolvedValueOnce({
        ok: true,
      });

      const result = await checkBackendHealth();

      expect(result).toBe(true);
      expect(fetch).toHaveBeenCalledWith('http://localhost:8000/health', expect.any(Object));

      // Second call should use cache
      const secondResult = await checkBackendHealth();
      expect(secondResult).toBe(true);
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('returns false and caches the result when health check fails', async () => {
      const { checkBackendHealth } = await import('../services/apiCheck');
      (vi.mocked(fetch) as any).mockResolvedValueOnce({
        ok: false,
      });

      const result = await checkBackendHealth();

      expect(result).toBe(false);
      expect(fetch).toHaveBeenCalledWith('http://localhost:8000/health', expect.any(Object));

      // Second call should use cache
      const secondResult = await checkBackendHealth();
      expect(secondResult).toBe(false);
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('returns false and caches the result when fetch throws error', async () => {
      const { checkBackendHealth } = await import('../services/apiCheck');
      (vi.mocked(fetch) as any).mockRejectedValueOnce(new Error('Network error'));

      const result = await checkBackendHealth();

      expect(result).toBe(false);
      expect(console.warn).toHaveBeenCalled();

      // Second call should use cache
      const secondResult = await checkBackendHealth();
      expect(secondResult).toBe(false);
      expect(fetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('isBackendAvailable', () => {
    it('returns false if health check previously failed', async () => {
      const { checkBackendHealth, isBackendAvailable } = await import('../services/apiCheck');
      (vi.mocked(fetch) as any).mockResolvedValueOnce({
        ok: false,
      });

      await checkBackendHealth();
      expect(isBackendAvailable()).toBe(false);
    });

    it('returns true if VITE_BACKEND_URL is set', async () => {
      vi.stubEnv('VITE_BACKEND_URL', 'http://api.example.com');
      const { isBackendAvailable } = await import('../services/apiCheck');
      expect(isBackendAvailable()).toBe(true);
    });

    it('returns true if in production', async () => {
      vi.stubEnv('PROD', 'true');
      const { isBackendAvailable } = await import('../services/apiCheck');
      expect(isBackendAvailable()).toBeTruthy();
    });

    it('returns false if no URL and not in production', async () => {
      vi.stubEnv('VITE_BACKEND_URL', '');
      vi.stubEnv('PROD', '');
      // Ensure we haven't failed a health check
      const { isBackendAvailable } = await import('../services/apiCheck');
      expect(isBackendAvailable()).toBe(false);
    });

    it('returns true if health check succeeded and URL is set', async () => {
      vi.stubEnv('VITE_BACKEND_URL', 'http://api.example.com');
      const { checkBackendHealth, isBackendAvailable } = await import('../services/apiCheck');
      (vi.mocked(fetch) as any).mockResolvedValueOnce({
        ok: true,
      });

      await checkBackendHealth();
      expect(isBackendAvailable()).toBe(true);
    });
  });
});
