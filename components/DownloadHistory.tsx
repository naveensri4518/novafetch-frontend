'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Trash2, RotateCcw, History, X, Film, Music, Image, LayoutGrid } from 'lucide-react';
import { useNovaStore, ContentType } from '@/lib/store';
import { useNovaStore as useStore } from '@/lib/store';

const TYPE_ICONS: Record<NonNullable<ContentType>, React.ElementType> = {
  video: Film, audio: Music, image: Image, carousel: LayoutGrid,
};
const TYPE_COLORS: Record<NonNullable<ContentType>, string> = {
  video: 'var(--purple-400)', audio: 'var(--cyan-400)', image: 'var(--pink-500)', carousel: 'var(--amber-400)',
};

function timeAgo(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function DownloadHistory() {
  const { history, removeFromHistory, clearHistory, setUrl } = useNovaStore();

  if (history.length === 0) return null;

  return (
    <section className="section-sm">
      <div className="container-xl" style={{ maxWidth: '760px' }}>
        <div className="glass-card" style={{ borderRadius: 'var(--radius-xl)', padding: '28px' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <History size={18} style={{ color: 'var(--cyan-400)' }} />
              </div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Download History</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{history.length} recent downloads</p>
              </div>
            </div>
            <button onClick={clearHistory} className="btn-ghost" style={{ fontSize: 13, color: 'var(--red-400)' }}>
              <Trash2 size={14} /> Clear all
            </button>
          </div>

          {/* Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <AnimatePresence>
              {history.map((item, i) => {
                const Icon = item.contentType ? TYPE_ICONS[item.contentType] : Film;
                const color = item.contentType ? TYPE_COLORS[item.contentType] : 'var(--purple-400)';

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, height: 0 }}
                    transition={{ delay: i * 0.04 }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      padding: '14px 16px', borderRadius: 'var(--radius-md)',
                      background: 'rgba(255,255,255,0.025)', border: '1px solid var(--border-subtle)',
                      transition: 'all 0.2s',
                    }}
                    className="glass-hover"
                  >
                    {/* Thumbnail */}
                    <div style={{ width: 48, height: 48, position: 'relative', flexShrink: 0 }}>
                      <div style={{ width: '100%', height: '100%', borderRadius: 8, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'absolute', inset: 0 }}>
                        <Icon size={20} style={{ color }} />
                      </div>
                      {item.thumbnail && (
                        <img
                          src={item.thumbnail} alt={item.title}
                          style={{ width: '100%', height: '100%', borderRadius: 8, objectFit: 'cover', position: 'absolute', inset: 0 }}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={(e) => { e.currentTarget.style.opacity = '0'; }}
                        />
                      )}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.title}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={11} /> {timeAgo(item.downloadedAt)}
                        </span>
                        {item.format && <span className="badge badge-purple" style={{ fontSize: 10 }}>{item.format.toUpperCase()}</span>}
                        {item.quality && <span className="badge badge-cyan" style={{ fontSize: 10 }}>{item.quality}</span>}
                        {item.platform && <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{item.platform}</span>}
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                      <button
                        onClick={() => setUrl(item.url)}
                        className="btn-ghost"
                        style={{ padding: '6px 12px', fontSize: 12 }}
                        title="Re-download"
                      >
                        <RotateCcw size={13} /> Re-fetch
                      </button>
                      <button
                        onClick={() => removeFromHistory(item.id)}
                        className="btn-ghost"
                        style={{ padding: '6px', color: 'var(--text-muted)' }}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
