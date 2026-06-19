'use client';

import { useEffect } from 'react';
import { useMap } from '@/stores/useMap';
import maplibregl from 'maplibre-gl';

export default function EffectsTool() {
  const { mapInstance, activeTool } = useMap();

  useEffect(() => {
    if (!mapInstance || activeTool !== 'effect') return;

    // Placeholder for effects tool logic (fog of war, pulse, vignette)
    const handleClick = (e: any) => {
      console.log('Effects tool clicked', e.lngLat);
    };

    mapInstance.on('click', handleClick);
    return () => mapInstance.off('click', handleClick);
  }, [mapInstance, activeTool]);

  return null;
}
