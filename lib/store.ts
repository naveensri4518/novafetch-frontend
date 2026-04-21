import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ContentType = 'video' | 'audio' | 'image' | 'carousel' | null;
export type Platform = 'instagram' | 'tiktok' | 'youtube' | 'twitter' | 'facebook' | 'reddit' | 'unknown' | null;
export type Quality = '1080p' | '720p' | '480p' | 'best';

export interface MediaInfo {
  platform: Platform;
  contentType: ContentType;
  title: string;
  caption: string;
  cleanCaption: string;
  duration: number | null;
  durationString: string | null;
  width: number | null;
  height: number | null;
  resolution: string | null;
  thumbnail: string | null;
  availableQualities: string[];
  estimatedSizeBytes: number | null;
  estimatedSizeMB: string | null;
  uploader: string | null;
  uploadDate: string | null;
  viewCount: number | null;
  likeCount: number | null;
  isPlaylist: boolean;
  entries: Array<{ id: string; title: string; thumbnail: string; duration: number }> | null;
}

export interface DownloadResult {
  downloadUrl: string;
  fileName: string;
  format: string;
  quality?: string;
}

export interface HistoryItem {
  id: string;
  url: string;
  platform: Platform;
  contentType: ContentType;
  title: string;
  thumbnail: string | null;
  downloadedAt: string;
  format: string;
  quality?: string;
}

interface NovaStore {
  // Input
  url: string;
  setUrl: (url: string) => void;

  // Detection
  mediaInfo: MediaInfo | null;
  setMediaInfo: (info: MediaInfo | null) => void;

  // Loading states
  isLoadingInfo: boolean;
  setIsLoadingInfo: (v: boolean) => void;
  isDownloading: boolean;
  setIsDownloading: (v: boolean) => void;
  downloadProgress: number;
  setDownloadProgress: (v: number) => void;

  // Quality
  selectedQuality: Quality;
  setSelectedQuality: (q: Quality) => void;

  // Error
  error: string | null;
  setError: (e: string | null) => void;

  // Download result
  downloadResult: DownloadResult | null;
  setDownloadResult: (r: DownloadResult | null) => void;

  // History
  history: HistoryItem[];
  addToHistory: (item: HistoryItem) => void;
  removeFromHistory: (id: string) => void;
  clearHistory: () => void;

  // UI mode
  activeTab: 'single' | 'batch';
  setActiveTab: (t: 'single' | 'batch') => void;

  // Analytics
  analytics: {
    totalDownloads: number;
    videoDownloads: number;
    audioDownloads: number;
    thumbnailDownloads: number;
    topPlatforms: Array<{ platform: string; count: number }>;
  } | null;
  setAnalytics: (a: NovaStore['analytics']) => void;

  // Reset
  reset: () => void;
}

export const useNovaStore = create<NovaStore>()(
  persist(
    (set) => ({
      url: '',
      setUrl: (url) => set({ url }),

      mediaInfo: null,
      setMediaInfo: (mediaInfo) => set({ mediaInfo }),

      isLoadingInfo: false,
      setIsLoadingInfo: (isLoadingInfo) => set({ isLoadingInfo }),
      isDownloading: false,
      setIsDownloading: (isDownloading) => set({ isDownloading }),
      downloadProgress: 0,
      setDownloadProgress: (downloadProgress) => set({ downloadProgress }),

      selectedQuality: 'best',
      setSelectedQuality: (selectedQuality) => set({ selectedQuality }),

      error: null,
      setError: (error) => set({ error }),

      downloadResult: null,
      setDownloadResult: (downloadResult) => set({ downloadResult }),

      history: [],
      addToHistory: (item) =>
        set((state) => ({
          history: [item, ...state.history.filter((h) => h.id !== item.id)].slice(0, 50),
        })),
      removeFromHistory: (id) =>
        set((state) => ({ history: state.history.filter((h) => h.id !== id) })),
      clearHistory: () => set({ history: [] }),

      activeTab: 'single',
      setActiveTab: (activeTab) => set({ activeTab }),

      analytics: null,
      setAnalytics: (analytics) => set({ analytics }),

      reset: () =>
        set({
          url: '',
          mediaInfo: null,
          isLoadingInfo: false,
          isDownloading: false,
          downloadProgress: 0,
          error: null,
          downloadResult: null,
        }),
    }),
    {
      name: 'novafetch-storage',
      partialize: (state) => ({ history: state.history }),
    }
  )
);
