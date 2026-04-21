'use client';

import { useCallback, useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Clipboard, Link2, Loader2, Sparkles, X, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNovaStore } from '@/lib/store';
import { api } from '@/lib/api';

const PLATFORM_PATTERNS: Record<string, { label: string; color: string }> = {
  instagram: { label: 'Instagram', color: '#e1306c' },
  tiktok:    { label: 'TikTok',    color: '#69c9d0' },
  youtube:   { label: 'YouTube',   color: '#ff0000' },
  twitter:   { label: 'Twitter/X', color: '#1da1f2' },
  facebook:  { label: 'Facebook',  color: '#1877f2' },
  reddit:    { label: 'Reddit',    color: '#ff4500' },
};

function detectPlatformClient(url: string): string | null {
  for (const [key] of Object.entries(PLATFORM_PATTERNS)) {
    if (url.includes(key)) return key;
    if (key === 'twitter' && (url.includes('x.com') || url.includes('twitter.com'))) return 'twitter';
  }
  return null;
}

export default function SmartInput() {
  const { url, setUrl, setMediaInfo, setIsLoadingInfo, isLoadingInfo, setError, reset, error } =
    useNovaStore();

  const [detectedPlatform, setDetectedPlatform] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-detect platform as user types
  useEffect(() => {
    try {
      if (url && url.startsWith('http')) {
        const p = detectPlatformClient(url.toLowerCase());
        setDetectedPlatform(p);
      } else {
        setDetectedPlatform(null);
      }
    } catch {}
  }, [url]);

  const handleSubmit = useCallback(
    async (urlToProcess?: string) => {
      const target = urlToProcess || url;
      if (!target.trim()) return toast.error('Please paste a URL first');

      reset();
      setUrl(target.trim());
      setIsLoadingInfo(true);
      setError(null);

      try {
        const info = await api.getInfo(target.trim()) as Parameters<typeof setMediaInfo>[0];
        setMediaInfo(info);
        toast.success('Media detected!', { icon: '🎯' });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to process URL';
        setError(message);
        toast.error(message);
      } finally {
        setIsLoadingInfo(false);
      }
    },
    [url, reset, setUrl, setIsLoadingInfo, setError, setMediaInfo]
  );

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.startsWith('http')) {
        setUrl(text.trim());
        toast.success('URL pasted!', { icon: '📋' });
      } else {
        toast.error('Clipboard does not contain a valid URL');
      }
    } catch {
      toast.error('Could not access clipboard');
    }
  }, [setUrl]);

  const { getRootProps, getInputProps } = useDropzone({
    noClick: true,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    onDrop: (_, __, event) => {
      setIsDragActive(false);
      const text = (event as DragEvent).dataTransfer?.getData('text') || '';
      if (text.startsWith('http')) {
        setUrl(text);
        handleSubmit(text);
      } else {
        toast.error('Drop a link, not a file');
      }
    },
  });

  const platformInfo = detectedPlatform ? PLATFORM_PATTERNS[detectedPlatform] : null;

  return (
    <section className="section-sm">
      <div className="container-xl" style={{ maxWidth: '760px' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {/* Main input card */}
          <div
            {...getRootProps()}
            className={`glass-card ${isDragActive ? 'drag-active' : ''}`}
            style={{
              borderRadius: 'var(--radius-2xl)',
              padding: '32px',
              transition: 'all 0.3s ease',
            }}
          >
            <input {...getInputProps()} />

            {/* Drag overlay */}
            <AnimatePresence>
              {isDragActive && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 'var(--radius-2xl)',
                    background: 'rgba(124, 58, 237, 0.1)',
                    zIndex: 10,
                    pointerEvents: 'none',
                  }}
                >
                  <div style={{ textAlign: 'center', color: 'var(--purple-400)' }}>
                    <Link2 size={40} style={{ margin: '0 auto 12px' }} />
                    <p style={{ fontSize: '18px', fontWeight: 600 }}>Drop your link here</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input row */}
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
              {/* Platform indicator */}
              <AnimatePresence>
                {platformInfo && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: `${platformInfo.color}20`,
                      border: `1px solid ${platformInfo.color}40`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Link2 size={16} style={{ color: platformInfo.color }} />
                  </motion.div>
                )}
              </AnimatePresence>

              <input
                ref={inputRef}
                type="url"
                value={url}
                onChange={(e) => { setUrl(e.target.value); setError(null); }}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                placeholder="Paste Instagram, TikTok, YouTube link..."
                className="input-glow"
                style={{
                  flex: 1,
                  padding: '16px 20px',
                  fontSize: '15px',
                  height: '56px',
                }}
              />

              {url && (
                <button
                  onClick={() => { setUrl(''); setError(null); setMediaInfo(null); }}
                  className="btn-ghost"
                  style={{ padding: '8px', borderRadius: '50%', flexShrink: 0 }}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Action buttons row */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={() => handleSubmit()}
                disabled={isLoadingInfo || !url.trim()}
                className="btn-primary"
                style={{ flex: '1', minWidth: '160px', height: '48px' }}
              >
                {isLoadingInfo ? (
                  <>
                    <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                    Analyzing…
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Fetch Media
                  </>
                )}
              </button>

              <button onClick={handlePaste} className="btn-secondary" style={{ height: '48px' }}>
                <Clipboard size={16} />
                Auto-Paste
              </button>
            </div>

            {/* Detected platform label */}
            <AnimatePresence>
              {platformInfo && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ marginTop: '14px', overflow: 'hidden' }}
                >
                  <span
                    style={{
                      fontSize: '13px',
                      color: platformInfo.color,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <span
                      style={{
                        width: '6px', height: '6px',
                        borderRadius: '50%',
                        background: platformInfo.color,
                        display: 'inline-block',
                        animation: 'ping-slow 1.5s ease-in-out infinite',
                      }}
                    />
                    Detected: <strong>{platformInfo.label}</strong>
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Error state */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                style={{
                  marginTop: '16px',
                  padding: '16px 20px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(248, 113, 113, 0.08)',
                  border: '1px solid rgba(248, 113, 113, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  color: 'var(--red-400)',
                  fontSize: '14px',
                }}
              >
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <div>
                  <strong>Error:</strong> {error}
                </div>
                <button
                  onClick={() => handleSubmit()}
                  style={{
                    marginLeft: 'auto',
                    fontSize: '13px',
                    color: 'var(--purple-400)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    flexShrink: 0,
                  }}
                >
                  Retry
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Drag & drop hint */}
          <p
            style={{
              textAlign: 'center',
              fontSize: '13px',
              color: 'var(--text-muted)',
              marginTop: '16px',
            }}
          >
            💡 You can also drag & drop a link here
          </p>
        </motion.div>
      </div>
    </section>
  );
}
