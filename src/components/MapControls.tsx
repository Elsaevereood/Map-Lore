'use client';

import React, { useEffect, useState } from 'react';
import { useMap } from '@/stores/useMap';
import { Plus, Minus, Compass } from 'lucide-react';

export default function MapControls() {
  const { mapInstance, camera, setCamera } = useMap();
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);

  useEffect(() => {
    if (!mapInstance) return;

    const handleMouseMove = (e: any) => {
      setCoords({
        lat: e.lngLat.lat,
        lng: e.lngLat.lng
      });
    };

    mapInstance.on('mousemove', handleMouseMove);
    return () => mapInstance.off('mousemove', handleMouseMove);
  }, [mapInstance]);

  const handleZoomIn = () => {
    if (mapInstance) mapInstance.zoomIn();
  };

  const handleZoomOut = () => {
    if (mapInstance) mapInstance.zoomOut();
  };

  const resetBearing = () => {
    if (mapInstance) mapInstance.resetNorth();
  };

  return (
    <>
      {/* Top right controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
        <div className="bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-md shadow-lg overflow-hidden flex flex-col">
          <button 
            className="p-2 hover:bg-[var(--bg-elevated)] transition-colors border-b border-[var(--border)]"
            onClick={handleZoomIn}
            title="Zoom In"
          >
            <Plus size={18} className="text-[var(--text-primary)]" />
          </button>
          <button 
            className="p-2 hover:bg-[var(--bg-elevated)] transition-colors"
            onClick={handleZoomOut}
            title="Zoom Out"
          >
            <Minus size={18} className="text-[var(--text-primary)]" />
          </button>
        </div>

        <button 
          className="bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-md p-2 shadow-lg hover:bg-[var(--bg-elevated)] transition-colors flex items-center justify-center"
          onClick={resetBearing}
          title="Reset North"
          style={{ transform: `rotate(${camera.bearing}deg)` }}
        >
          <Compass size={18} className="text-[var(--text-primary)]" />
        </button>
      </div>

      {/* Bottom left coordinates */}
      {coords && (
        <div className="absolute bottom-4 left-4 bg-[var(--bg-tertiary)]/80 backdrop-blur-sm border border-[var(--border)] rounded px-2 py-1 text-xs font-mono text-[var(--text-secondary)] pointer-events-none z-10">
          {coords.lat.toFixed(4)}°, {coords.lng.toFixed(4)}°
        </div>
      )}
    </>
  );
}
