'use client';

import { Zap, ExternalLink, MessageCircle } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer
      style={{
        position: 'relative',
        zIndex: 1,
        borderTop: '1px solid var(--border-subtle)',
        padding: '48px 24px',
        marginTop: '40px',
      }}
    >
      <div className="container-xl">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '40px',
          marginBottom: '40px',
        }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, var(--purple-600), #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={15} color="#fff" />
              </div>
              <span className="font-space" style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
                Nova<span className="text-gradient">Fetch</span>
              </span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, maxWidth: 240 }}>
              The next-generation social media downloader. Fast, free, and premium.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Supported</h4>
            {['Instagram', 'TikTok', 'YouTube', 'Twitter/X', 'Facebook', 'Reddit'].map(p => (
              <div key={p} style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>{p}</div>
            ))}
          </div>

          <div>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Legal</h4>
            {['Terms of Service', 'Privacy Policy', 'Cookie Policy', 'DMCA'].map(l => (
              <div key={l} style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8, cursor: 'pointer' }}>{l}</div>
            ))}
          </div>
        </div>

        <div className="divider" style={{ marginBottom: 24 }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            © 2026 NovaFetch. For educational purposes only. Respect content creators' rights.
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ padding: '6px 10px' }}>
              <ExternalLink size={15} />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ padding: '6px 10px' }}>
              <MessageCircle size={15} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
