'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Film, Music, Image, LayoutGrid, Mic } from 'lucide-react';
import { useNovaStore, ContentType } from '@/lib/store';

const TYPE_CONFIG: Record<
  NonNullable<ContentType>,
  { label: string; icon: React.ElementType; badge: string; desc: string; color: string }
> = {
  video: {
    label: 'Video',
    icon: Film,
    badge: 'badge-purple',
    desc: 'HD video ready to download',
    color: 'var(--purple-400)',
  },
  audio: {
    label: 'Audio Track',
    icon: Music,
    badge: 'badge-cyan',
    desc: 'MP3 extraction available',
    color: 'var(--cyan-400)',
  },
  image: {
    label: 'Image',
    icon: Image,
    badge: 'badge-green',
    desc: 'Full resolution image',
    color: 'var(--green-400)',
  },
  carousel: {
    label: 'Carousel',
    icon: LayoutGrid,
    badge: 'badge-pink',
    desc: 'Multiple media items',
    color: 'var(--pink-500)',
  },
};

export default function DetectionBadge() {
  const { mediaInfo, isLoadingInfo } = useNovaStore();

  if (!isLoadingInfo && !mediaInfo) return null;

  return (
    <section className="section-sm" style={{ paddingTop: '8px', paddingBottom: '16px' }}>
      <div className="container-xl" style={{ maxWidth: '760px' }}>
        <AnimatePresence mode="wait">
          {isLoadingInfo && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-card"
              style={{
                borderRadius: 'var(--radius-lg)',
                padding: '20px 24px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  border: '2px solid var(--purple-600)',
                  borderTopColor: 'transparent',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
              <div>
                <div
                  className="skeleton"
                  style={{ width: '140px', height: '16px', borderRadius: '8px', marginBottom: '8px' }}
                />
                <div
                  className="skeleton"
                  style={{ width: '200px', height: '12px', borderRadius: '6px' }}
                />
              </div>
            </motion.div>
          )}

          {!isLoadingInfo && mediaInfo?.contentType && (
            <motion.div
              key="detected"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="glass-card"
              style={{
                borderRadius: 'var(--radius-lg)',
                padding: '20px 24px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                borderColor: `${TYPE_CONFIG[mediaInfo.contentType].color}30`,
              }}
            >
              {(() => {
                const cfg = TYPE_CONFIG[mediaInfo.contentType!];
                const Icon = cfg.icon;
                return (
                  <>
                    <motion.div
                      initial={{ rotate: -180, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '14px',
                        background: `${cfg.color}15`,
                        border: `1px solid ${cfg.color}30`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={22} style={{ color: cfg.color }} />
                    </motion.div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                        <span className={`badge ${cfg.badge}`}>{cfg.label}</span>
                        {mediaInfo.platform && (
                          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                            from{' '}
                            <strong style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                              {mediaInfo.platform}
                            </strong>
                          </span>
                        )}
                      </div>
                      <p
                        style={{
                          fontSize: '14px',
                          color: 'var(--text-secondary)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {mediaInfo.title}
                      </p>
                    </div>

                    {mediaInfo.availableQualities?.length > 0 && (
                      <div style={{ flexShrink: 0 }}>
                        <span className="badge badge-green">
                          {mediaInfo.availableQualities[0]} Available
                        </span>
                      </div>
                    )}
                  </>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
