'use client';

import { motion } from 'framer-motion';
import { Zap, Download, Shield, Globe } from 'lucide-react';

const stats = [
  { label: 'Downloads', value: '2M+', icon: Download },
  { label: 'Platforms', value: '10+', icon: Globe },
  { label: 'Uptime', value: '99.9%', icon: Shield },
  { label: 'Speed', value: '<2s', icon: Zap },
];

export default function Hero() {
  return (
    <section className="section" style={{ paddingTop: '120px', paddingBottom: '40px' }}>
      <div className="container-xl">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex justify-center mb-8"
        >
          <div className="badge badge-purple animate-pulse-glow">
            <Zap size={12} />
            <span>Next-Gen Social Media Downloader</span>
          </div>
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-center mb-6"
        >
          <h1
            className="font-space text-gradient"
            style={{
              fontSize: 'clamp(56px, 10vw, 96px)',
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
            }}
          >
            NovaFetch
          </h1>
          <div
            style={{
              fontSize: 'clamp(18px, 3vw, 26px)',
              color: 'var(--text-secondary)',
              fontWeight: 400,
              marginTop: '12px',
              letterSpacing: '-0.01em',
            }}
          >
            Fastest Downloader{' '}
            <span style={{ color: 'var(--amber-400)' }}>⚡</span>
            {' '}— HD video, audio & thumbnails{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #ec4899)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: 600,
              }}
            >
              no watermark
            </span>
          </div>
        </motion.div>

        {/* Supported platforms pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex flex-wrap justify-center gap-3 mb-12"
        >
          {[
            { name: 'Instagram', color: '#e1306c' },
            { name: 'TikTok',    color: '#69c9d0' },
            { name: 'YouTube',   color: '#ff0000' },
            { name: 'Twitter/X', color: '#1da1f2' },
            { name: 'Facebook',  color: '#1877f2' },
            { name: 'Reddit',    color: '#ff4500' },
          ].map((p, i) => (
            <motion.span
              key={p.name}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + i * 0.05 }}
              style={{
                padding: '6px 14px',
                borderRadius: '9999px',
                fontSize: '13px',
                fontWeight: 500,
                background: `${p.color}15`,
                border: `1px solid ${p.color}30`,
                color: p.color,
              }}
            >
              {p.name}
            </motion.span>
          ))}
        </motion.div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="glass-card"
          style={{
            borderRadius: 'var(--radius-xl)',
            padding: '24px 40px',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '24px',
            maxWidth: '600px',
            margin: '0 auto',
          }}
        >
          {stats.map(({ label, value, icon: Icon }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.08 }}
              style={{ textAlign: 'center' }}
            >
              <Icon size={18} style={{ color: 'var(--purple-400)', margin: '0 auto 6px' }} />
              <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-space)' }}>
                {value}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>
                {label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
