'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Plus, Trash2, Download, Loader2, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';

interface BatchItem {
  url: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  title?: string;
  downloadUrl?: string;
  fileName?: string;
  error?: string;
}

export default function BatchDownloader() {
  const [items, setItems] = useState<BatchItem[]>([{ url: '', status: 'pending' }]);
  const [isRunning, setIsRunning] = useState(false);
  const [rawText, setRawText] = useState('');
  const [useTextMode, setUseTextMode] = useState(false);

  const addRow = () => setItems(prev => [...prev, { url: '', status: 'pending' }]);
  const removeRow = (i: number) => setItems(prev => prev.filter((_, idx) => idx !== i));
  const updateUrl = (i: number, url: string) =>
    setItems(prev => prev.map((item, idx) => idx === i ? { ...item, url } : item));

  const parseTextUrls = () => {
    const urls = rawText.split('\n').map(l => l.trim()).filter(l => l.startsWith('http'));
    if (!urls.length) return toast.error('No valid URLs found');
    setItems(urls.slice(0, 10).map(url => ({ url, status: 'pending' })));
    setUseTextMode(false);
    toast.success(`${urls.length} URLs loaded`);
  };

  const runBatch = async () => {
    const validItems = items.filter(i => i.url.startsWith('http'));
    if (!validItems.length) return toast.error('Add at least one valid URL');

    setIsRunning(true);
    setItems(prev =>
      prev.map(i => i.url.startsWith('http') ? { ...i, status: 'processing' } : i)
    );

    try {
      const urls = validItems.map(i => i.url);
      const results = await api.downloadBatch(urls, 'best') as Array<{
        url: string; success: boolean; title?: string; downloadUrl?: string; fileName?: string; error?: string;
      }>;

      setItems(prev =>
        prev.map(item => {
          const r = results.find(res => res.url === item.url);
          if (!r) return item;
          return {
            ...item,
            status: r.success ? 'done' : 'error',
            title: r.title,
            downloadUrl: r.downloadUrl,
            fileName: r.fileName,
            error: r.error,
          };
        })
      );
      toast.success('Batch complete!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Batch failed');
    } finally {
      setIsRunning(false);
    }
  };

  const triggerDownload = (downloadUrl: string, fileName: string) => {
    const a = document.createElement('a');
    a.href = api.getDownloadUrl(downloadUrl);
    a.download = fileName;
    a.target = '_blank';
    a.click();
  };

  const doneCount = items.filter(i => i.status === 'done').length;
  const errorCount = items.filter(i => i.status === 'error').length;

  return (
    <section className="section-sm">
      <div className="container-xl" style={{ maxWidth: '760px' }}>
        <div className="glass-card" style={{ borderRadius: 'var(--radius-xl)', padding: '28px' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Layers size={18} style={{ color: 'var(--purple-400)' }} />
              </div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Batch Downloader</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Download up to 10 links at once</p>
              </div>
            </div>

            <button
              onClick={() => setUseTextMode(!useTextMode)}
              className="btn-ghost"
              style={{ fontSize: 13 }}
            >
              {useTextMode ? 'List mode' : 'Paste list'}
            </button>
          </div>

          {/* Text paste mode */}
          <AnimatePresence>
            {useTextMode && (
              <motion.div
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden', marginBottom: 16 }}
              >
                <textarea
                  value={rawText}
                  onChange={e => setRawText(e.target.value)}
                  placeholder={'Paste URLs here, one per line:\nhttps://instagram.com/...\nhttps://tiktok.com/...'}
                  className="input-glow"
                  style={{ width: '100%', minHeight: 120, padding: '14px 16px', fontSize: 13, borderRadius: 'var(--radius-md)', resize: 'vertical', display: 'block' }}
                />
                <button onClick={parseTextUrls} className="btn-primary" style={{ marginTop: 10, height: 40, fontSize: 13 }}>
                  Load URLs
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* URL rows */}
          {!useTextMode && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              {items.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  style={{ display: 'flex', gap: 10, alignItems: 'center' }}
                >
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: item.status === 'done' ? 'rgba(74,222,128,0.15)' : item.status === 'error' ? 'rgba(248,113,113,0.15)' : item.status === 'processing' ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${item.status === 'done' ? 'rgba(74,222,128,0.3)' : item.status === 'error' ? 'rgba(248,113,113,0.3)' : item.status === 'processing' ? 'rgba(124,58,237,0.3)' : 'var(--border-subtle)'}`,
                  }}>
                    {item.status === 'done' && <CheckCircle size={12} style={{ color: 'var(--green-400)' }} />}
                    {item.status === 'error' && <XCircle size={12} style={{ color: 'var(--red-400)' }} />}
                    {item.status === 'processing' && <Loader2 size={12} style={{ color: 'var(--purple-400)', animation: 'spin 1s linear infinite' }} />}
                    {item.status === 'pending' && <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>{i + 1}</span>}
                  </div>

                  <input
                    type="url"
                    value={item.url}
                    onChange={e => updateUrl(i, e.target.value)}
                    placeholder={`https://...`}
                    disabled={isRunning}
                    className="input-glow"
                    style={{ flex: 1, padding: '10px 14px', fontSize: 13, height: 42 }}
                  />

                  {item.status === 'done' && item.downloadUrl && (
                    <button onClick={() => triggerDownload(item.downloadUrl!, item.fileName!)} className="btn-ghost" style={{ padding: '8px 12px', color: 'var(--green-400)', borderColor: 'rgba(74,222,128,0.3)', flexShrink: 0 }}>
                      <Download size={14} />
                    </button>
                  )}

                  {items.length > 1 && !isRunning && (
                    <button onClick={() => removeRow(i)} className="btn-ghost" style={{ padding: '8px', flexShrink: 0, color: 'var(--red-400)' }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          )}

          {/* Controls */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            {!useTextMode && items.length < 10 && (
              <button onClick={addRow} disabled={isRunning} className="btn-ghost" style={{ fontSize: 13 }}>
                <Plus size={15} /> Add URL
              </button>
            )}

            <button
              onClick={runBatch}
              disabled={isRunning}
              className="btn-primary"
              style={{ flex: 1, minWidth: 140, height: 44, fontSize: 14 }}
            >
              {isRunning
                ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Processing…</>
                : <><Download size={16} /> Download All</>}
            </button>
          </div>

          {/* Summary */}
          {(doneCount > 0 || errorCount > 0) && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {doneCount > 0 && <span className="badge badge-green"><CheckCircle size={12} /> {doneCount} done</span>}
              {errorCount > 0 && <span className="badge" style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--red-400)', border: '1px solid rgba(248,113,113,0.25)' }}><AlertCircle size={12} /> {errorCount} failed</span>}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
