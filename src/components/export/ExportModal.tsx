'use client';

import React, { useState } from 'react';
import { X, Video, Image as ImageIcon, Settings2, Download } from 'lucide-react';
import { useProject } from '@/stores/useProject';

export default function ExportModal({ onClose }: { onClose: () => void }) {
  const { exportSettings, setExportSettings } = useProject();
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleExport = async () => {
    setIsExporting(true);
    setProgress(0);
    
    // Simulate export progress
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsExporting(false);
          return 100;
        }
        return p + 5;
      });
    }, 200);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-xl w-[480px] shadow-2xl overflow-hidden animate-slide-up">
        <div className="flex justify-between items-center p-4 border-b border-[var(--border)]">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Download size={20} /> Export Map
          </h2>
          <button onClick={onClose} className="btn-icon">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Format</label>
            <div className="flex gap-2">
              <button 
                className={`flex-1 py-2 rounded-md flex items-center justify-center gap-2 transition-colors ${exportSettings.format === 'mp4' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-elevated)]'}`}
                onClick={() => setExportSettings({ format: 'mp4' })}
              >
                <Video size={16} /> MP4 Video
              </button>
              <button 
                className={`flex-1 py-2 rounded-md flex items-center justify-center gap-2 transition-colors ${exportSettings.format === 'png' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-elevated)]'}`}
                onClick={() => setExportSettings({ format: 'png' })}
              >
                <ImageIcon size={16} /> PNG Image
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Aspect Ratio</label>
            <div className="grid grid-cols-4 gap-2">
              {['16:9', '9:16', '1:1', '4:5'].map(ratio => (
                <button 
                  key={ratio}
                  className={`py-3 rounded-md text-sm font-medium transition-colors border ${exportSettings.aspectRatio === ratio ? 'border-[var(--accent)] bg-[var(--accent-glow)] text-[var(--accent)]' : 'border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--border-active)]'}`}
                  onClick={() => setExportSettings({ aspectRatio: ratio as any })}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-2">
              <Settings2 size={16} /> Resolution
            </label>
            <div className="flex gap-2">
              {['720p', '1080p', '4k'].map(res => (
                <button 
                  key={res}
                  className={`flex-1 py-2 rounded-md text-sm transition-colors border ${exportSettings.resolution === res ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--border-active)]'}`}
                  onClick={() => setExportSettings({ resolution: res as any })}
                >
                  {res.toUpperCase()}
                  {res !== '720p' && <span className="ml-2 text-[10px] px-1.5 py-0.5 bg-yellow-500/20 text-yellow-500 rounded">PRO</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input 
                type="checkbox" 
                checked={exportSettings.watermark}
                onChange={(e) => setExportSettings({ watermark: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent)]"
              />
              <span className="text-sm text-[var(--text-primary)]">Include MapLore Watermark</span>
            </label>
            <p className="text-xs text-[var(--text-tertiary)] mt-1 ml-7">Free tier requires watermark</p>
          </div>
        </div>

        <div className="p-4 bg-[var(--bg-secondary)] border-t border-[var(--border)]">
          {isExporting ? (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Rendering {exportSettings.format.toUpperCase()}...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[var(--accent)] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <button 
              className="w-full py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold rounded-md transition-colors"
              onClick={handleExport}
            >
              Export {exportSettings.format.toUpperCase()}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
