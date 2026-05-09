import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { downloadFile, downloadText, downloadBinary, downloadBlob } from '../utils/downloadUtils';

describe('downloadUtils', () => {
  let appendChildSpy: any;
  let removeChildSpy: any;
  let createElementSpy: any;
  let mockElement: any;

  beforeEach(() => {
    vi.useFakeTimers();

    // Mock document methods
    mockElement = {
      href: '',
      download: '',
      style: { display: '' },
      target: '',
      rel: '',
      click: vi.fn(),
      dispatchEvent: vi.fn(),
    };

    createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue(mockElement as any);
    appendChildSpy = vi.spyOn(document.body, 'appendChild').mockImplementation(() => mockElement as any);
    removeChildSpy = vi.spyOn(document.body, 'removeChild').mockImplementation(() => mockElement as any);

    // Mock requestAnimationFrame
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    });

    // Mock URL methods (already mocked in setup.ts, but let's be sure)
    if (!URL.createObjectURL) {
      URL.createObjectURL = vi.fn(() => 'mock-url');
    }
    if (!URL.revokeObjectURL) {
      URL.revokeObjectURL = vi.fn();
    }

    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('downloadFile', () => {
    it('should create an anchor element and trigger download for string data', () => {
      downloadFile('test content', 'test.txt', 'text/plain');

      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(appendChildSpy).toHaveBeenCalledWith(mockElement);
      expect(mockElement.download).toBe('test.txt');
      expect(mockElement.href).toBe('mock-url');
      expect(mockElement.target).toBe('_blank');

      // Fast-forward requestAnimationFrame and setTimeout
      vi.runAllTimers();

      expect(mockElement.click).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalledWith(mockElement);
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('mock-url');
    });

    it('should handle Uint8Array data', () => {
      const data = new Uint8Array([72, 101, 108, 108, 111]); // "Hello"
      downloadFile(data, 'hello.bin', 'application/octet-stream');

      expect(mockElement.download).toBe('hello.bin');
      expect(mockElement.href).toBe('mock-url');
    });

    it('should handle Blob data', () => {
      const blob = new Blob(['blob content'], { type: 'text/plain' });
      downloadFile(blob, 'blob.txt');

      expect(mockElement.download).toBe('blob.txt');
      expect(mockElement.href).toBe('mock-url');
    });

    it('should throw error for unsupported data type', () => {
      const consoleSpy = vi.spyOn(console, 'error');
      // @ts-ignore - testing invalid input
      downloadFile(12345, 'error.txt');

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Download failed:'), expect.any(Error));
    });
  });

  describe('downloadText', () => {
    it('should call downloadFile with correct arguments', () => {
      downloadText('hello text', 'hello.txt');

      expect(mockElement.download).toBe('hello.txt');
      // The default mimeType in downloadText is 'text/plain'
      // We can't easily check the blob content here without more complex mocking
      // but we verified downloadFile works.
    });

    it('should support custom mime type', () => {
      downloadText('{"a":1}', 'data.json', 'application/json');
      expect(mockElement.download).toBe('data.json');
    });
  });

  describe('downloadBinary', () => {
    it('should call downloadFile with binary data', () => {
      const data = new Uint8Array([1, 2, 3]);
      downloadBinary(data, 'data.bin', 'application/octet-stream');

      expect(mockElement.download).toBe('data.bin');
    });
  });

  describe('downloadBlob', () => {
    it('should call downloadFile with a blob', () => {
      const blob = new Blob(['content']);
      downloadBlob(blob, 'file.txt');

      expect(mockElement.download).toBe('file.txt');
    });
  });

  describe('fallback mechanisms', () => {
    it('should try MouseEvent fallback if a.download is missing', () => {
      // simulate missing download property (some older browsers)
      delete (mockElement as any).download;

      downloadFile('content', 'file.txt');
      vi.runAllTimers();

      expect(mockElement.dispatchEvent).toHaveBeenCalledWith(expect.any(MouseEvent));
    });

    it('should try window.open fallback if standard click fails', () => {
      mockElement.click.mockImplementation(() => {
        throw new Error('Click failed');
      });
      const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

      downloadFile('content', 'file.txt');
      vi.runAllTimers();

      expect(openSpy).toHaveBeenCalledWith('mock-url', '_blank');
    });
  });
});
