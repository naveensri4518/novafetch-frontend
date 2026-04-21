const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Simple in-memory cache
const cache = new Map<string, { data: unknown; ts: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function fromCache(key: string) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  return null;
}
function toCache(key: string, data: unknown) {
  cache.set(key, { data, ts: Date.now() });
}

async function post<T>(endpoint: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120_000),
  });

  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Request failed');
  return json.data as T;
}

async function get<T>(endpoint: string): Promise<T> {
  const cached = fromCache(endpoint);
  if (cached) return cached as T;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    signal: AbortSignal.timeout(30_000),
  });

  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'Request failed');
  toCache(endpoint, json.data);
  return json.data as T;
}

export const api = {
  getInfo: (url: string) => {
    const cached = fromCache(`info:${url}`);
    if (cached) return Promise.resolve(cached);
    return post('/api/download/info', { url }).then((d) => {
      toCache(`info:${url}`, d);
      return d;
    });
  },

  downloadVideo: (url: string, quality: string) =>
    post('/api/download/video', { url, quality }),

  downloadAudio: (url: string) =>
    post('/api/download/audio', { url }),

  downloadThumbnail: (url: string) =>
    post('/api/download/thumbnail', { url }),

  downloadAll: (url: string, quality: string) =>
    post('/api/download/all', { url, quality }),

  downloadBatch: (urls: string[], quality: string) =>
    post('/api/download/batch', { urls, quality }),

  getAnalytics: () =>
    get('/api/analytics'),

  getDownloadUrl: (path: string) => `${API_BASE}${path}`,
};

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function estimateDownloadTime(bytes: number, speedMbps = 10): string {
  if (!bytes) return 'Unknown';
  const seconds = (bytes * 8) / (speedMbps * 1_000_000);
  if (seconds < 60) return `~${Math.ceil(seconds)}s`;
  return `~${Math.ceil(seconds / 60)}m`;
}
