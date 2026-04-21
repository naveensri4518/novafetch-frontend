'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart2, Download, Film, Music, Image, TrendingUp } from 'lucide-react';
import { api } from '@/lib/api';

interface Analytics {
  totalDownloads: number;
  videoDownloads: number;
  audioDownloads: number;
  thumbnailDownloads: number;
  topPlatforms: Array<{ platform: string; count: number }>;
}

const PLATFORM_COLORS: Record<string, string> = {
  instagram: '#e1306c', tiktok: '#69c9d0', youtube: '#ff0000',
  twitter: '#1da1f2', facebook: '#1877f2', reddit: '#ff4500', unknown: '#94a3b8',
};

export default function AnalyticsDashboard() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAnalytics()
      .then(d => setData(d as Analytics))
      .catch(() => setData({ totalDownloads: 0, videoDownloads: 0, audioDownloads: 0, thumbnailDownloads: 0, topPlatforms: [] }))
      .finally(() => setLoading(false));
  }, []);

  const stats = data
    ? [
        { label: 'Total Downloads', value: data.totalDownloads.toLocaleString(), icon: Download, color: 'var(--purple-400)' },
        { label: 'Videos', value: data.videoDownloads.toLocaleString(), icon: Film, color: 'var(--cyan-400)' },
        { label: 'Audio Tracks', value: data.audioDownloads.toLocaleString(), icon: Music, color: 'var(--pink-500)' },
        { label: 'Thumbnails', value: data.thumbnailDownloads.toLocaleString(), icon: Image, color: 'var(--amber-400)' },
      ]
    : [];

  const maxCount = data?.topPlatforms.reduce((m, p) => Math.max(m, p.count), 1) || 1;

  return (
    <section className="section-sm">
      <div className="container-xl" style={{ maxWidth: '760px' }}>
        <div className="glass-card" style={{ borderRadius: 'var(--radius-xl)', padding: '28px' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BarChart2 size={18} style={{ color: 'var(--amber-400)' }} />
            </div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Analytics</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Platform usage statistics</p>
            </div>
          </div>

          {/* Stats grid */}
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 24 }}>
              {[1,2,3,4].map(i => (
                <div key={i} className="skeleton" style={{ height: 80, borderRadius: 'var(--radius-md)' }} />
              ))}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 24 }}>
              {stats.map(({ label, value, icon: Icon, color }, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  style={{
                    padding: '16px', borderRadius: 'var(--radius-md)',
                    background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)',
                    textAlign: 'center',
                  }}
                >
                  <Icon size={20} style={{ color, margin: '0 auto 8px' }} />
                  <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-space)' }}>{value}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Top platforms bar chart */}
          {data?.topPlatforms && data.topPlatforms.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
                <TrendingUp size={14} style={{ color: 'var(--text-muted)' }} />
                <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>Top Platforms</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data.topPlatforms.map((p, i) => {
                  const pct = Math.round((p.count / maxCount) * 100);
                  const color = PLATFORM_COLORS[p.platform] || '#94a3b8';
                  return (
                    <motion.div
                      key={p.platform}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      style={{ display: 'flex', alignItems: 'center', gap: 12 }}
                    >
                      <span style={{ width: 72, fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'capitalize', flexShrink: 0 }}>{p.platform}</span>
                      <div style={{ flex: 1, height: 8, borderRadius: 9999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, delay: 0.2 + i * 0.06 }}
                          style={{ height: '100%', borderRadius: 9999, background: color }}
                        />
                      </div>
                      <span style={{ width: 32, fontSize: 12, color: 'var(--text-muted)', textAlign: 'right', flexShrink: 0 }}>{p.count}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
