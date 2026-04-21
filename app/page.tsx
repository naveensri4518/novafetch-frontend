'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Hero from '@/components/Hero';
import SmartInput from '@/components/SmartInput';
import DetectionBadge from '@/components/DetectionBadge';
import MediaPreview from '@/components/MediaPreview';
import DownloadOptions from '@/components/DownloadOptions';
import BatchDownloader from '@/components/BatchDownloader';
import DownloadHistory from '@/components/DownloadHistory';
import AnalyticsDashboard from '@/components/AnalyticsDashboard';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useNovaStore } from '@/lib/store';

export default function Home() {
  const { activeTab, setActiveTab } = useNovaStore();

  return (
    <>
      {/* Background */}
      <div className="grid-bg" />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <Navbar />

      <main style={{ position: 'relative', zIndex: 1 }}>
        <Hero />

        {/* Tab switcher */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px', position: 'relative', zIndex: 1 }}>
          <div
            style={{
              display: 'inline-flex',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '9999px',
              padding: '4px',
              gap: '4px',
            }}
          >
            {(['single', 'batch'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '10px 24px',
                  borderRadius: '9999px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 600,
                  transition: 'all 0.2s',
                  background: activeTab === tab
                    ? 'linear-gradient(135deg, var(--purple-600), #6d28d9)'
                    : 'transparent',
                  color: activeTab === tab ? '#fff' : 'var(--text-muted)',
                  boxShadow: activeTab === tab ? '0 4px 16px rgba(124,58,237,0.4)' : 'none',
                }}
              >
                {tab === 'single' ? '⚡ Single URL' : '📦 Batch Mode'}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'single' ? (
            <motion.div key="single" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <SmartInput />
              <DetectionBadge />
              <MediaPreview />
              <DownloadOptions />
            </motion.div>
          ) : (
            <motion.div key="batch" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div style={{ paddingTop: '16px' }}>
                <BatchDownloader />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <DownloadHistory />
        <AnalyticsDashboard />

        {/* Features section */}
        <FeaturesSection />
      </main>

      <Footer />
    </>
  );
}

function FeaturesSection() {
  const features = [
    { icon: '⚡', title: 'Lightning Fast', desc: 'Powered by yt-dlp with smart caching. Your download starts in under 2 seconds.' },
    { icon: '🎬', title: 'HD Quality', desc: 'Download up to 1080p video without any watermarks or quality loss.' },
    { icon: '🎵', title: 'Audio Extraction', desc: 'Extract clean MP3 audio from any video with zero quality loss.' },
    { icon: '📋', title: 'Caption Cleaner', desc: 'AI-powered caption cleaner removes hashtags and emojis automatically.' },
    { icon: '📦', title: 'Batch Download', desc: 'Process up to 10 links simultaneously. Perfect for content creators.' },
    { icon: '🔒', title: 'Privacy First', desc: 'No account needed. IPs are hashed. No data sold or stored permanently.' },
  ];

  return (
    <section style={{ padding: '80px 0 40px', position: 'relative', zIndex: 1 }}>
      <div className="container-xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 48 }}
        >
          <h2
            className="font-space"
            style={{ fontSize: 'clamp(28px,5vw,40px)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}
          >
            Why choose{' '}
            <span className="text-gradient">NovaFetch?</span>
          </h2>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto' }}>
            Built for speed, designed for creators. Everything you need in one premium tool.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass-card glass-hover"
              style={{ borderRadius: 'var(--radius-lg)', padding: '24px', cursor: 'default' }}
            >
              <div style={{ fontSize: 32, marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
