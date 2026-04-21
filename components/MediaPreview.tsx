'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Clock, Monitor, User, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNovaStore } from '@/lib/store';

export default function MediaPreview() {
  const { mediaInfo, isLoadingInfo } = useNovaStore();
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const [captionCopied, setCaptionCopied] = useState(false);
  const [useCleanCaption, setUseCleanCaption] = useState(false);
  const [thumbnailLoaded, setThumbnailLoaded] = useState(false);

  if (!isLoadingInfo && !mediaInfo) return null;

  if (isLoadingInfo) {
    return (
      <section className="section-sm">
        <div className="container-xl" style={{ maxWidth: '760px' }}>
          <div className="glass-card" style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden' }}>
            <div className="skeleton" style={{ width: '100%', aspectRatio: '16/9' }} />
            <div style={{ padding: '24px' }}>
              <div className="skeleton" style={{ width: '60%', height: '20px', borderRadius: '8px', marginBottom: '12px' }} />
              <div className="skeleton" style={{ width: '40%', height: '14px', borderRadius: '6px' }} />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!mediaInfo) return null;

  const handleCopyCaption = () => {
    const caption = useCleanCaption ? mediaInfo.cleanCaption : mediaInfo.caption;
    navigator.clipboard.writeText(caption).then(() => {
      setCaptionCopied(true);
      toast.success('Caption copied!');
      setTimeout(() => setCaptionCopied(false), 2000);
    });
  };

  const displayCaption = useCleanCaption ? mediaInfo.cleanCaption : mediaInfo.caption;

  return (
    <motion.section className="section-sm" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="container-xl" style={{ maxWidth: '760px' }}>
        <div className="glass-card" style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden' }}>
          {/* Thumbnail */}
          {mediaInfo.isPlaylist && mediaInfo.entries ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '2px', background: 'var(--bg-base)' }}>
              {mediaInfo.entries.slice(0, 6).map((entry, i) => (
                <div key={i} style={{ aspectRatio: '1', overflow: 'hidden', position: 'relative' }}>
                  {entry.thumbnail
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={entry.thumbnail} alt={`Item ${i+1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" referrerPolicy="no-referrer" />
                    : <div className="skeleton" style={{ width: '100%', height: '100%' }} />
                  }
                  <div style={{ position: 'absolute', top: 6, left: 6, background: 'rgba(0,0,0,0.7)', borderRadius: 6, padding: '2px 8px', fontSize: 11, color: '#fff', fontWeight: 600 }}>{i+1}</div>
                </div>
              ))}
            </div>
          ) : mediaInfo.thumbnail ? (
            <div style={{ position: 'relative', background: 'var(--bg-base)', aspectRatio: '16/9' }}>
              {!thumbnailLoaded && <div className="skeleton" style={{ position: 'absolute', inset: 0 }} />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaInfo.thumbnail} alt={mediaInfo.title} onLoad={() => setThumbnailLoaded(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: thumbnailLoaded ? 1 : 0, transition: 'opacity 0.3s' }} loading="lazy" referrerPolicy="no-referrer" />
            </div>
          ) : null}

          <div style={{ padding: '24px' }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16, lineHeight: 1.4 }}>{mediaInfo.title}</h2>

            {/* Meta pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
              {mediaInfo.durationString && <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--text-secondary)' }}><Clock size={14} style={{ color: 'var(--purple-400)' }} />{mediaInfo.durationString}</span>}
              {mediaInfo.resolution && <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--text-secondary)' }}><Monitor size={14} style={{ color: 'var(--cyan-400)' }} />{mediaInfo.resolution}</span>}
              {mediaInfo.uploader && <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--text-secondary)' }}><User size={14} style={{ color: 'var(--pink-500)' }} />{mediaInfo.uploader}</span>}
              {mediaInfo.viewCount != null && <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--text-secondary)' }}><Eye size={14} style={{ color: 'var(--amber-400)' }} />{mediaInfo.viewCount.toLocaleString()} views</span>}
              {mediaInfo.estimatedSizeMB && <span className="badge badge-purple">~{mediaInfo.estimatedSizeMB} MB</span>}
              <span className="badge badge-green">✓ No Watermark</span>
            </div>

            {/* Caption */}
            {displayCaption && (
              <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', padding: 16, border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Caption</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => setUseCleanCaption(!useCleanCaption)} style={{ fontSize: 11, padding: '3px 10px', borderRadius: 9999, cursor: 'pointer', border: 'none', background: useCleanCaption ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.05)', color: useCleanCaption ? 'var(--purple-400)' : 'var(--text-muted)' }}>
                      {useCleanCaption ? '✨ Cleaned' : 'Clean'}
                    </button>
                    <button onClick={handleCopyCaption} className="btn-ghost" style={{ padding: '4px 10px' }}>
                      {captionCopied ? <Check size={14} /> : <Copy size={14} />} {captionCopied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, maxHeight: captionExpanded ? 'none' : 72, overflow: 'hidden' }}>{displayCaption}</p>
                {displayCaption.length > 200 && (
                  <button onClick={() => setCaptionExpanded(!captionExpanded)} className="btn-ghost" style={{ marginTop: 8, fontSize: 12 }}>
                    {captionExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />} {captionExpanded ? 'Less' : 'More'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
