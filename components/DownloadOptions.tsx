'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Music, Image, Package, ChevronDown, Loader2, ExternalLink, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNovaStore, Quality } from '@/lib/store';
import { api } from '@/lib/api';
import { v4 as uuidv4 } from 'uuid';

const QUALITY_OPTIONS: { value: Quality; label: string; badge?: string }[] = [
  { value: 'best',  label: 'Best Quality', badge: 'Recommended' },
  { value: '1080p', label: '1080p HD' },
  { value: '720p',  label: '720p' },
  { value: '480p',  label: '480p' },
];

interface DownloadResult {
  downloadUrl: string;
  fileName: string;
  format: string;
  quality?: string;
}

interface DownloadButton {
  id: string;
  label: string;
  icon: React.ElementType;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  action: () => Promise<any>;
  color: string;
  isPrimary?: boolean;
}

export default function DownloadOptions() {
  const { mediaInfo, url, selectedQuality, setSelectedQuality, addToHistory, isDownloading, setIsDownloading } = useNovaStore();
  const [activeDownload, setActiveDownload] = useState<string | null>(null);
  const [completedDownloads, setCompletedDownloads] = useState<Set<string>>(new Set());
  const [qualityOpen, setQualityOpen] = useState(false);

  if (!mediaInfo) return null;

  const triggerDownload = (downloadUrl: string, fileName: string) => {
    // Navigate directly to the file URL. Since the backend sends Content-Disposition: attachment,
    // this will trigger a download without navigating away from the page or being blocked by popup blockers.
    window.location.href = api.getDownloadUrl(downloadUrl);
  };

  const handleDownload = async (type: string, action: () => Promise<{ downloadUrl: string; fileName: string; format: string; quality?: string }>) => {
    setActiveDownload(type);
    setIsDownloading(true);
    try {
      const result = await action();
      triggerDownload(result.downloadUrl, result.fileName);
      setCompletedDownloads(prev => new Set([...prev, type]));
      toast.success(`${type} downloaded!`, { icon: '🎉' });

      addToHistory({
        id: uuidv4(),
        url,
        platform: mediaInfo.platform,
        contentType: mediaInfo.contentType,
        title: mediaInfo.title,
        thumbnail: mediaInfo.thumbnail,
        downloadedAt: new Date().toISOString(),
        format: result.format,
        quality: result.quality,
      });

      setTimeout(() => setCompletedDownloads(prev => { const n = new Set(prev); n.delete(type); return n; }), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Download failed';
      toast.error(msg);
    } finally {
      setActiveDownload(null);
      setIsDownloading(false);
    }
  };

  const buttons: DownloadButton[] = [
    {
      id: 'video',
      label: 'Download Video',
      icon: Download,
      color: 'var(--purple-600)',
      isPrimary: true,
      action: () => api.downloadVideo(url, selectedQuality) as Promise<{ downloadUrl: string; fileName: string; format: string; quality?: string }>,
    },
    {
      id: 'audio',
      label: 'Download MP3',
      icon: Music,
      color: '#22d3ee',
      action: () => api.downloadAudio(url) as Promise<{ downloadUrl: string; fileName: string; format: string; quality?: string }>,
    },
    {
      id: 'thumbnail',
      label: 'Download Thumbnail',
      icon: Image,
      color: '#ec4899',
      action: () => api.downloadThumbnail(url) as Promise<{ downloadUrl: string; fileName: string; format: string; quality?: string }>,
    },
    {
      id: 'all',
      label: 'Download All (ZIP)',
      icon: Package,
      color: '#fbbf24',
      action: () => api.downloadAll(url, selectedQuality) as Promise<{ downloadUrl: string; fileName: string; format: string; quality?: string }>,
    },
  ];

  const selectedQualityOption = QUALITY_OPTIONS.find(q => q.value === selectedQuality) || QUALITY_OPTIONS[0];

  return (
    <motion.section
      className="section-sm"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
    >
      <div className="container-xl" style={{ maxWidth: '760px' }}>
        <div className="glass-card" style={{ borderRadius: 'var(--radius-xl)', padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Download Options</h3>

            {/* Quality selector */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setQualityOpen(!qualityOpen)}
                className="btn-secondary"
                style={{ padding: '8px 16px', fontSize: 13, gap: 8 }}
              >
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green-400)', display: 'inline-block' }} />
                {selectedQualityOption.label}
                <ChevronDown size={14} style={{ transform: qualityOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>

              <AnimatePresence>
                {qualityOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -8 }}
                    style={{
                      position: 'absolute', right: 0, top: '100%', marginTop: 8,
                      background: 'rgba(15,15,26,0.98)', border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)', padding: '6px', zIndex: 50,
                      minWidth: 180, backdropFilter: 'blur(20px)',
                    }}
                  >
                    {QUALITY_OPTIONS.map(q => (
                      <button
                        key={q.value}
                        onClick={() => { setSelectedQuality(q.value); setQualityOpen(false); }}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          width: '100%', padding: '10px 12px', borderRadius: 8, border: 'none',
                          cursor: 'pointer', fontSize: 13, fontWeight: 500,
                          background: selectedQuality === q.value ? 'rgba(124,58,237,0.15)' : 'transparent',
                          color: selectedQuality === q.value ? 'var(--purple-400)' : 'var(--text-secondary)',
                          transition: 'all 0.15s',
                        }}
                      >
                        {q.label}
                        {q.badge && <span className="badge badge-cyan" style={{ fontSize: 10 }}>{q.badge}</span>}
                        {selectedQuality === q.value && <CheckCircle size={14} />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Download buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            {buttons.map(({ id, label, icon: Icon, color, isPrimary, action }, i) => {
              const isActive = activeDownload === id;
              const isDone = completedDownloads.has(id);
              const disabled = isDownloading && !isActive;

              return (
                <motion.button
                  key={id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  onClick={() => handleDownload(id, action)}
                  disabled={disabled || isActive}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '14px 20px', borderRadius: 'var(--radius-md)',
                    border: isPrimary ? 'none' : `1px solid ${color}30`,
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    fontWeight: 600, fontSize: 14,
                    transition: 'all 0.2s',
                    background: isPrimary
                      ? `linear-gradient(135deg, ${color}, #6d28d9)`
                      : `${color}10`,
                    color: isPrimary ? '#fff' : color,
                    boxShadow: isPrimary && !disabled ? `0 4px 20px ${color}40` : 'none',
                    opacity: disabled ? 0.5 : 1,
                    transform: isActive ? 'scale(0.98)' : 'scale(1)',
                    position: 'relative', overflow: 'hidden',
                  }}
                >
                  {isActive
                    ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }} />
                    : isDone
                    ? <CheckCircle size={18} style={{ flexShrink: 0 }} />
                    : <Icon size={18} style={{ flexShrink: 0 }} />
                  }
                  <span>{isDone ? 'Downloaded!' : label}</span>
                  {isPrimary && <ExternalLink size={14} style={{ marginLeft: 'auto', opacity: 0.7 }} />}
                </motion.button>
              );
            })}
          </div>

          {/* Available qualities info */}
          {mediaInfo.availableQualities?.length > 0 && (
            <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Available qualities:</span>
              {mediaInfo.availableQualities.map(q => (
                <span key={q} className="badge badge-purple" style={{ fontSize: 11 }}>{q}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}
