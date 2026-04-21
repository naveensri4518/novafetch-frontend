import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space', display: 'swap' });

export const metadata: Metadata = {
  title: 'NovaFetch – Fastest Social Media Downloader ⚡',
  description: 'Download videos, audio, thumbnails and captions from Instagram, TikTok, YouTube, Twitter & more. Free, fast, and no watermark.',
  keywords: ['social media downloader', 'instagram downloader', 'tiktok downloader', 'youtube downloader', 'reels downloader', 'video downloader'],
  authors: [{ name: 'NovaFetch' }],
  creator: 'NovaFetch',
  openGraph: {
    title: 'NovaFetch – Fastest Social Media Downloader ⚡',
    description: 'Download videos, audio, thumbnails and captions from Instagram, TikTok, YouTube, Twitter & more.',
    url: 'https://novafetch.app',
    siteName: 'NovaFetch',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NovaFetch – Fastest Social Media Downloader ⚡',
    description: 'Download videos, audio, and more from any social media platform.',
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.svg',
    apple: '/apple-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#7c3aed',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgba(15, 15, 20, 0.95)',
              color: '#e2e8f0',
              border: '1px solid rgba(124, 58, 237, 0.3)',
              backdropFilter: 'blur(20px)',
              borderRadius: '12px',
              padding: '12px 16px',
              fontSize: '14px',
              fontFamily: 'var(--font-inter)',
            },
            success: { iconTheme: { primary: '#7c3aed', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </body>
    </html>
  );
}
