'use client';

import { useEffect, useCallback, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { useMapStore } from '@/stores/useMapStore';
import type { IconElement } from '@/stores/useMapStore';
import './IconTool.css';

/* ── Built-in icon library ── */
const ICON_LIBRARY: { key: string; label: string; svg: string }[] = [
  {
    key: 'castle',
    label: 'Castle',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M21 7h-2V3h-2v4h-2V3h-2v4h-2V3H9v4H7V3H5v4H3v14h18V7zm-2 12H5V9h14v10z"/><rect x="8" y="12" width="3" height="5"/><rect x="13" y="12" width="3" height="5"/></svg>`,
  },
  {
    key: 'sword',
    label: 'Sword',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M19.07 4.93l-6.36 6.37-1.41-1.42L17.66 3.5l1.41 1.43zM7.05 13.59l-3.54 3.54 3.36 3.36 3.54-3.54-3.36-3.36zm1.41-1.42l3.36 3.36 1.41-1.41-3.36-3.37-1.41 1.42zM3.51 17.13l1.42 1.42-1.42 1.41L2.1 18.54l1.41-1.41z"/></svg>`,
  },
  {
    key: 'crown',
    label: 'Crown',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z"/></svg>`,
  },
  {
    key: 'flag',
    label: 'Flag',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6h-5.6z"/></svg>`,
  },
  {
    key: 'shield',
    label: 'Shield',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>`,
  },
  {
    key: 'star',
    label: 'Star',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>`,
  },
  {
    key: 'city',
    label: 'City',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M15 11V5l-3-3-3 3v2H3v14h18V11h-6zm-8 8H5v-2h2v2zm0-4H5v-2h2v2zm0-4H5V9h2v2zm6 8h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V9h2v2zm0-4h-2V5h2v2zm6 12h-2v-2h2v2zm0-4h-2v-2h2v2z"/></svg>`,
  },
  {
    key: 'anchor',
    label: 'Anchor',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M17 15l1.55 1.55c-.96 1.69-3.33 3.04-5.55 3.37V11h3V9h-3V7.82C14.16 7.4 15 6.3 15 5c0-1.65-1.35-3-3-3S9 3.35 9 5c0 1.3.84 2.4 2 2.82V9H8v2h3v8.92c-2.22-.33-4.59-1.68-5.55-3.37L7 15l-4 3 4 3 1.62-1.63C10.18 21.36 13.41 22 14 22c.59 0 3.82-.64 5.38-2.63L21 21l-4-3v-3zm-5-9c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/></svg>`,
  },
  {
    key: 'cross',
    label: 'Cross',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M10 2h4v6h6v4h-6v10h-4V12H4V8h6V2z"/></svg>`,
  },
  {
    key: 'pin',
    label: 'Map Pin',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z"/></svg>`,
  },
  {
    key: 'explosion',
    label: 'Explosion',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><path d="M11 15H6l7-14v8h5l-7 14v-8z"/></svg>`,
  },
  {
    key: 'skull',
    label: 'Skull',
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><circle cx="12" cy="10" r="7"/><rect x="9" y="17" width="2" height="4" rx="1"/><rect x="13" y="17" width="2" height="4" rx="1"/><circle cx="9.5" cy="9.5" r="1.5" fill="#1a1a22"/><circle cx="14.5" cy="9.5" r="1.5" fill="#1a1a22"/></svg>`,
  },
];

/**
 * IconTool — Shows an icon picker grid, then places the chosen icon on map
 * click as a MapLibre Marker with custom SVG HTML.
 */
export default function IconTool() {
  const mapInstance = useMapStore((s) => s.mapInstance);
  const activeTool = useMapStore((s) => s.activeTool);
  const selectedColor = useMapStore((s) => s.selectedColor);
  const addElement = useMapStore((s) => s.addElement);
  const selectElement = useMapStore((s) => s.selectElement);
  const generateId = useMapStore((s) => s.generateId);
  const registerMarker = useMapStore((s) => s.registerMarker);

  const [chosenIcon, setChosenIcon] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [citySearch, setCitySearch] = useState('');
  const [mode, setMode] = useState<'icon' | 'city'>('icon');

  /* ── Open picker when tool activates ── */
  useEffect(() => {
    if (activeTool === 'icon') {
      setPickerOpen(true);
    } else {
      setPickerOpen(false);
      setChosenIcon(null);
      setCitySearch('');
    }
  }, [activeTool]);

  /* ── Place icon on map click ── */
  const placeIcon = useCallback(
    (lng: number, lat: number, iconKey: string) => {
      if (!mapInstance) return;

      const iconData = ICON_LIBRARY.find((i) => i.key === iconKey);
      if (!iconData) return;

      const id = generateId('icon');

      const el = document.createElement('div');
      el.className = 'maplore-icon-marker';
      el.setAttribute('data-icon-id', id);
      el.innerHTML = iconData.svg;
      el.style.color = selectedColor;
      el.style.width = '32px';
      el.style.height = '32px';
      el.style.cursor = 'pointer';
      el.style.filter = 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))';
      el.style.transition = 'transform 0.15s ease';

      el.addEventListener('mouseenter', () => {
        el.style.transform = 'scale(1.2)';
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)';
      });
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        selectElement(id);
      });

      const marker = new maplibregl.Marker({ element: el, draggable: true })
        .setLngLat([lng, lat])
        .addTo(mapInstance);

      registerMarker(id, marker);

      const iconEl: IconElement = {
        id,
        type: 'icon',
        name: iconData.label,
        visible: true,
        locked: false,
        opacity: 1,
        zIndex: 1,
        createdAt: Date.now(),
        iconId: iconKey,
        coordinates: [lng, lat],
        size: 32,
        colorTint: selectedColor,
        rotation: 0,
        label: null,
      };

      addElement(iconEl);
      selectElement(id);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mapInstance, selectedColor],
  );

  /* ── Map click handler ── */
  const handleClick = useCallback(
    (e: maplibregl.MapMouseEvent) => {
      if (!chosenIcon) return;
      placeIcon(e.lngLat.lng, e.lngLat.lat, chosenIcon);
    },
    [chosenIcon, placeIcon],
  );

  useEffect(() => {
    if (!mapInstance || activeTool !== 'icon' || !chosenIcon) return;

    mapInstance.getCanvas().style.cursor = 'copy';
    mapInstance.on('click', handleClick);

    return () => {
      mapInstance.off('click', handleClick);
      mapInstance.getCanvas().style.cursor = '';
    };
  }, [mapInstance, activeTool, chosenIcon, handleClick]);

  /* ── City search handler ── */
  const handleCitySearch = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== 'Enter' || !citySearch.trim()) return;

      /* Simple city coordinate lookup (hardcoded for common cities) */
      const cities: Record<string, [number, number]> = {
        london: [-0.1276, 51.5074],
        paris: [2.3522, 48.8566],
        rome: [12.4964, 41.9028],
        berlin: [13.405, 52.52],
        moscow: [37.6173, 55.7558],
        istanbul: [28.9784, 41.0082],
        cairo: [31.2357, 30.0444],
        beijing: [116.4074, 39.9042],
        tokyo: [139.6917, 35.6895],
        delhi: [77.209, 28.6139],
        'new york': [-74.006, 40.7128],
        washington: [-77.0369, 38.9072],
        athens: [23.7275, 37.9838],
        baghdad: [44.3661, 33.3152],
        jerusalem: [35.2137, 31.7683],
        mecca: [39.8579, 21.3891],
        vienna: [16.3738, 48.2082],
        madrid: [- 3.7038, 40.4168],
        lisbon: [-9.1393, 38.7223],
        amsterdam: [4.9041, 52.3676],
        warsaw: [21.0122, 52.2297],
        stockholm: [18.0686, 59.3293],
        constantinople: [28.9784, 41.0082],
        alexandria: [29.9187, 31.2001],
        carthage: [10.3232, 36.8528],
        sparta: [22.4306, 37.0738],
        babylon: [44.4209, 32.5363],
      };

      const key = citySearch.trim().toLowerCase();
      const coords = cities[key];
      if (coords) {
        placeIcon(coords[0], coords[1], 'city');
        if (mapInstance) {
          mapInstance.flyTo({ center: coords, zoom: 6 });
        }
        setCitySearch('');
      }
    },
    [citySearch, placeIcon, mapInstance],
  );

  /* ── Render icon picker ── */
  if (activeTool !== 'icon' || !pickerOpen) return null;

  return (
    <div className="icon-tool-picker">
      <div className="icon-tool-header">
        <button
          className={`icon-tool-tab ${mode === 'icon' ? 'active' : ''}`}
          onClick={() => setMode('icon')}
        >
          Icons
        </button>
        <button
          className={`icon-tool-tab ${mode === 'city' ? 'active' : ''}`}
          onClick={() => setMode('city')}
        >
          City Marker
        </button>
      </div>

      {mode === 'icon' && (
        <>
          <p className="icon-tool-hint">
            {chosenIcon
              ? `Click on the map to place "${ICON_LIBRARY.find((i) => i.key === chosenIcon)?.label}"`
              : 'Select an icon below'}
          </p>
          <div className="icon-tool-grid">
            {ICON_LIBRARY.map((icon) => (
              <button
                key={icon.key}
                className={`icon-tool-item ${chosenIcon === icon.key ? 'selected' : ''}`}
                onClick={() => setChosenIcon(icon.key)}
                title={icon.label}
                dangerouslySetInnerHTML={{ __html: icon.svg }}
              />
            ))}
          </div>
        </>
      )}

      {mode === 'city' && (
        <div className="icon-tool-city">
          <p className="icon-tool-hint">Search for a city to place a marker</p>
          <input
            className="icon-tool-city-input"
            type="text"
            placeholder="e.g. Constantinople, Rome…"
            value={citySearch}
            onChange={(e) => setCitySearch(e.target.value)}
            onKeyDown={handleCitySearch}
          />
        </div>
      )}
    </div>
  );
}
