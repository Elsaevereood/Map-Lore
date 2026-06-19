'use client';

import { useEffect, useCallback, useState, useRef } from 'react';
import { useMapStore } from '@/stores/useMapStore';
import type { ArrowElement, ArrowStyle } from '@/stores/useMapStore';

/**
 * ArrowTool — Draws arrows / lines on the map via GeoJSON sources + layers.
 *
 * Modes:
 *  • straight / dashed — click start, see preview, click end
 *  • multi-point — click to add vertices, double-click to finish
 */
export default function ArrowTool() {
  const mapInstance = useMapStore((s) => s.mapInstance);
  const activeTool = useMapStore((s) => s.activeTool);
  const selectedColor = useMapStore((s) => s.selectedColor);
  const addElement = useMapStore((s) => s.addElement);
  const selectElement = useMapStore((s) => s.selectElement);
  const generateId = useMapStore((s) => s.generateId);

  const [points, setPoints] = useState<[number, number][]>([]);
  const [arrowMode, setArrowMode] = useState<ArrowStyle>('straight');
  const previewSourceId = useRef('arrow-preview-src');
  const previewLayerId = useRef('arrow-preview-layer');
  const isDrawing = useRef(false);

  /* ── Ensure preview source + layer exist ── */
  const ensurePreviewLayer = useCallback(() => {
    if (!mapInstance) return;

    if (!mapInstance.getSource(previewSourceId.current)) {
      mapInstance.addSource(previewSourceId.current, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
    }

    if (!mapInstance.getLayer(previewLayerId.current)) {
      mapInstance.addLayer({
        id: previewLayerId.current,
        type: 'line',
        source: previewSourceId.current,
        paint: {
          'line-color': selectedColor,
          'line-width': 2.5,
          'line-dasharray': [4, 3],
        },
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
      });
    }
  }, [mapInstance, selectedColor]);

  /* ── Update preview line ── */
  const updatePreview = useCallback(
    (pts: [number, number][], cursor?: [number, number]) => {
      if (!mapInstance) return;
      const src = mapInstance.getSource(previewSourceId.current);
      if (!src || !('setData' in src)) return;

      const coords = cursor ? [...pts, cursor] : pts;
      if (coords.length < 2) {
        (src as maplibregl.GeoJSONSource).setData({
          type: 'FeatureCollection',
          features: [],
        });
        return;
      }

      (src as maplibregl.GeoJSONSource).setData({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: coords,
        },
      } as GeoJSON.Feature);
    },
    [mapInstance],
  );

  /* ── Commit arrow → create permanent layer ── */
  const commitArrow = useCallback(
    (pts: [number, number][]) => {
      if (!mapInstance || pts.length < 2) return;

      const id = generateId('arr');
      const sourceId = `arrow-src-${id}`;
      const layerId = `arrow-layer-${id}`;
      const headLayerId = `arrow-head-${id}`;

      /* Determine dash array */
      let dasharray: number[] | undefined;
      if (arrowMode === 'dashed') dasharray = [6, 4];

      /* Add source */
      mapInstance.addSource(sourceId, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: { type: 'LineString', coordinates: pts },
        } as GeoJSON.Feature,
      });

      /* Add line layer */
      const paintProps: Record<string, unknown> = {
        'line-color': selectedColor,
        'line-width': 3,
      };
      if (dasharray) paintProps['line-dasharray'] = dasharray;

      mapInstance.addLayer({
        id: layerId,
        type: 'line',
        source: sourceId,
        paint: paintProps,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
      });

      /* Arrowhead — small triangle symbol at the last point */
      const lastPt = pts[pts.length - 1];
      const prevPt = pts[pts.length - 2];
      const angle =
        (Math.atan2(lastPt[1] - prevPt[1], lastPt[0] - prevPt[0]) * 180) /
        Math.PI;

      /* We use a simple triangle via an SDF icon (MapLibre built-in). 
         If unavailable, skip arrowhead silently. */
      const arrowheadSourceId = `${sourceId}-head`;
      mapInstance.addSource(arrowheadSourceId, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: { rotation: -angle + 90 },
          geometry: { type: 'Point', coordinates: lastPt },
        } as GeoJSON.Feature,
      });

      /* Try adding symbol layer for arrowhead (uses built-in marker if available) */
      try {
        mapInstance.addLayer({
          id: headLayerId,
          type: 'symbol',
          source: arrowheadSourceId,
          layout: {
            'icon-image': 'triangle-11', // MapLibre default sprite
            'icon-size': 1.2,
            'icon-rotate': ['get', 'rotation'],
            'icon-allow-overlap': true,
          },
          paint: {
            'icon-color': selectedColor,
          },
        });
      } catch {
        /* arrowhead not critical — continue */
      }

      /* Store element */
      const arrowEl: ArrowElement = {
        id,
        type: 'arrow',
        name: `Arrow ${pts.length}pt`,
        visible: true,
        locked: false,
        opacity: 1,
        zIndex: 1,
        createdAt: Date.now(),
        points: pts,
        arrowStyle: arrowMode,
        color: selectedColor,
        width: 3,
        lineStyle: arrowMode === 'dashed' ? 'dashed' : 'solid',
        arrowheadStyle: 'filled',
        glowEffect: false,
        drawProgress: 100,
      };

      addElement(arrowEl);
      selectElement(id);

      /* Clean up preview */
      updatePreview([], undefined);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mapInstance, selectedColor, arrowMode],
  );

  /* ── Click handler ── */
  const handleClick = useCallback(
    (e: maplibregl.MapMouseEvent) => {
      const pt: [number, number] = [e.lngLat.lng, e.lngLat.lat];

      if (arrowMode === 'multi-point') {
        setPoints((prev) => {
          const next = [...prev, pt];
          updatePreview(next);
          isDrawing.current = true;
          return next;
        });
      } else {
        /* straight / dashed: two-click */
        setPoints((prev) => {
          if (prev.length === 0) {
            isDrawing.current = true;
            return [pt];
          } else {
            const finalPts: [number, number][] = [...prev, pt];
            commitArrow(finalPts);
            isDrawing.current = false;
            return [];
          }
        });
      }
    },
    [arrowMode, updatePreview, commitArrow],
  );

  /* ── Double-click to finish multi-point ── */
  const handleDblClick = useCallback(
    (e: maplibregl.MapMouseEvent) => {
      e.preventDefault();
      if (arrowMode !== 'multi-point' || points.length < 2) return;
      commitArrow(points);
      setPoints([]);
      isDrawing.current = false;
    },
    [arrowMode, points, commitArrow],
  );

  /* ── Mouse move: update preview line ── */
  const handleMouseMove = useCallback(
    (e: maplibregl.MapMouseEvent) => {
      if (!isDrawing.current || points.length === 0) return;
      updatePreview(points, [e.lngLat.lng, e.lngLat.lat]);
    },
    [points, updatePreview],
  );

  /* ── Attach / detach ── */
  useEffect(() => {
    if (!mapInstance || activeTool !== 'arrow') {
      /* Cleanup preview on tool switch */
      if (mapInstance) {
        try {
          if (mapInstance.getLayer(previewLayerId.current))
            mapInstance.removeLayer(previewLayerId.current);
          if (mapInstance.getSource(previewSourceId.current))
            mapInstance.removeSource(previewSourceId.current);
        } catch { /* swallow */ }
      }
      setPoints([]);
      isDrawing.current = false;
      return;
    }

    ensurePreviewLayer();
    mapInstance.getCanvas().style.cursor = 'crosshair';

    mapInstance.on('click', handleClick);
    mapInstance.on('dblclick', handleDblClick);
    mapInstance.on('mousemove', handleMouseMove);

    return () => {
      mapInstance.off('click', handleClick);
      mapInstance.off('dblclick', handleDblClick);
      mapInstance.off('mousemove', handleMouseMove);
      mapInstance.getCanvas().style.cursor = '';
    };
  }, [mapInstance, activeTool, handleClick, handleDblClick, handleMouseMove, ensurePreviewLayer]);

  /* ── Escape to cancel ── */
  useEffect(() => {
    if (activeTool !== 'arrow') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPoints([]);
        isDrawing.current = false;
        updatePreview([], undefined);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTool, updatePreview]);

  return null; // Logic-only
}
