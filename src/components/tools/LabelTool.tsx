'use client';

import { useEffect, useCallback, useState, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { useMapStore } from '@/stores/useMapStore';
import type { LabelElement } from '@/stores/useMapStore';
import './LabelTool.css';

/**
 * LabelTool — When active, clicking the map opens an inline text input
 * at the click location.  Pressing Enter creates a map-anchored label
 * via a MapLibre Marker with custom HTML.
 */
export default function LabelTool() {
  const mapInstance = useMapStore((s) => s.mapInstance);
  const activeTool = useMapStore((s) => s.activeTool);
  const addElement = useMapStore((s) => s.addElement);
  const selectElement = useMapStore((s) => s.selectElement);
  const generateId = useMapStore((s) => s.generateId);
  const registerMarker = useMapStore((s) => s.registerMarker);
  const selectedColor = useMapStore((s) => s.selectedColor);

  const [inputPos, setInputPos] = useState<{ x: number; y: number } | null>(null);
  const [inputCoords, setInputCoords] = useState<{ lng: number; lat: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /* ── Create a label at the given coordinates ── */
  const createLabel = useCallback(
    (text: string, lng: number, lat: number) => {
      if (!mapInstance || !text.trim()) return;

      const id = generateId('lbl');

      /* Build the marker DOM */
      const el = document.createElement('div');
      el.className = 'maplore-label';
      el.setAttribute('data-label-id', id);
      el.textContent = text;
      el.style.color = selectedColor;
      el.style.fontFamily = "'Inter', sans-serif";
      el.style.fontSize = '16px';
      el.style.fontWeight = 'normal';
      el.style.pointerEvents = 'auto';
      el.style.cursor = 'pointer';
      el.style.userSelect = 'none';
      el.style.textShadow = '0 1px 4px rgba(0,0,0,0.7)';
      el.style.whiteSpace = 'nowrap';
      el.style.padding = '2px 6px';
      el.style.borderRadius = '3px';
      el.style.transition = 'transform 0.15s ease, box-shadow 0.15s ease';

      /* Select element on click */
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        selectElement(id);
      });

      const marker = new maplibregl.Marker({ element: el, draggable: true })
        .setLngLat([lng, lat])
        .addTo(mapInstance);

      registerMarker(id, marker);

      const labelEl: LabelElement = {
        id,
        type: 'label',
        name: text.length > 20 ? text.slice(0, 20) + '…' : text,
        visible: true,
        locked: false,
        opacity: 1,
        zIndex: 1,
        createdAt: Date.now(),
        labelType: 'text',
        text,
        coordinates: [lng, lat],
        fontFamily: 'Inter',
        fontSize: 16,
        fontWeight: 'normal',
        letterSpacing: 0,
        color: selectedColor,
        textShadow: false,
        rotation: 0,
        backgroundColor: null,
        padding: 4,
        animation: null,
      };

      addElement(labelEl);
      selectElement(id);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mapInstance, selectedColor],
  );

  /* ── Click handler ── */
  const handleClick = useCallback(
    (e: maplibregl.MapMouseEvent) => {
      setInputPos({ x: e.point.x, y: e.point.y });
      setInputCoords({ lng: e.lngLat.lng, lat: e.lngLat.lat });

      /* Focus the input after render */
      requestAnimationFrame(() => inputRef.current?.focus());
    },
    [],
  );

  /* ── Attach / detach click handler ── */
  useEffect(() => {
    if (!mapInstance || activeTool !== 'label') {
      setInputPos(null);
      return;
    }

    mapInstance.getCanvas().style.cursor = 'text';
    mapInstance.on('click', handleClick);

    return () => {
      mapInstance.off('click', handleClick);
      mapInstance.getCanvas().style.cursor = '';
      setInputPos(null);
    };
  }, [mapInstance, activeTool, handleClick]);

  /* ── Handle Enter key ── */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputCoords) {
      const val = (e.target as HTMLInputElement).value;
      if (val.trim()) {
        createLabel(val.trim(), inputCoords.lng, inputCoords.lat);
      }
      setInputPos(null);
      setInputCoords(null);
    } else if (e.key === 'Escape') {
      setInputPos(null);
      setInputCoords(null);
    }
  };

  if (!inputPos) return null;

  return (
    <div
      className="label-tool-input-overlay"
      style={{ left: inputPos.x, top: inputPos.y }}
    >
      <input
        ref={inputRef}
        className="label-tool-input"
        type="text"
        placeholder="Type label…"
        autoFocus
        onKeyDown={handleKeyDown}
        onBlur={() => {
          setInputPos(null);
          setInputCoords(null);
        }}
      />
    </div>
  );
}
