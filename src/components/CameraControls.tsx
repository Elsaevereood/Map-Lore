'use client';

import React from 'react';
import { useMap } from '@/stores/useMap';
import { Compass, RotateCw, Focus, Maximize } from 'lucide-react';

export default function CameraControls() {
  const { mapInstance, camera, setCamera, activeTool } = useMap();
  const [search, setSearch] = React.useState('');

  if (activeTool !== 'select') return null; // Only show in select/camera mode, or create a specific 'camera' tool

  const handleRotation = (e: React.ChangeEvent<HTMLInputElement>) => {
    const bearing = parseFloat(e.target.value);
    setCamera({ bearing });
    if (mapInstance) {
      mapInstance.setBearing(bearing);
    }
  };

  const handlePitch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pitch = parseFloat(e.target.value);
    setCamera({ pitch });
    if (mapInstance) {
      mapInstance.setPitch(pitch);
    }
  };

  const handleFocus = () => {
    if (!mapInstance || !search) return;
    
    // Very naive search implementation for v1
    // Usually we would geocode this or search the loaded GeoJSON
    // For now, let's just trigger a placeholder flyTo
    mapInstance.flyTo({
      center: [78.9629, 20.5937], // India center
      zoom: 4,
      essential: true
    });
  };

  const handleReset = () => {
    setCamera({ bearing: 0, pitch: 0 });
    if (mapInstance) {
      mapInstance.resetNorthPitch();
    }
  };

  return (
    <div className="property-panel p-4 bg-[var(--bg-tertiary)] border-l border-[var(--border)] h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Focus size={18} /> Camera Controls
        </h2>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <label className="flex justify-between text-sm font-medium">
            <span>Rotation (Bearing)</span>
            <span className="text-[var(--text-secondary)]">{camera.bearing.toFixed(0)}°</span>
          </label>
          <div className="flex items-center gap-4">
            <div 
              className="w-10 h-10 rounded-full border-2 border-[var(--border)] flex items-center justify-center relative bg-[var(--bg-secondary)]"
              style={{ transform: `rotate(${camera.bearing}deg)` }}
            >
              <div className="w-1 h-3 bg-[var(--accent)] absolute top-0 rounded-full" />
              <Compass size={16} className="text-[var(--text-secondary)]" />
            </div>
            <input 
              type="range" 
              min="-180" max="180" step="1" 
              value={camera.bearing} 
              onChange={handleRotation}
              className="flex-1 accent-[var(--accent)]"
            />
          </div>
        </div>

        <div className="space-y-3">
          <label className="flex justify-between text-sm font-medium">
            <span>Tilt (Pitch)</span>
            <span className="text-[var(--text-secondary)]">{camera.pitch.toFixed(0)}°</span>
          </label>
          <input 
            type="range" 
            min="0" max="60" step="1" 
            value={camera.pitch} 
            onChange={handlePitch}
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <div className="pt-4 border-t border-[var(--border)] space-y-4">
          <label className="text-sm font-medium">Focus on Location</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              className="input flex-1"
              placeholder="e.g. Pakistan"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleFocus()}
            />
            <button className="btn-primary px-3" onClick={handleFocus}>
              <Maximize size={16} />
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border)]">
          <button 
            className="btn-secondary w-full flex items-center justify-center gap-2"
            onClick={handleReset}
          >
            <RotateCw size={16} /> Reset View
          </button>
        </div>
      </div>
    </div>
  );
}
