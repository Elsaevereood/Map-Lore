'use client';

import { useEffect, useCallback, useState, useRef } from 'react';
import { useMapStore } from '@/stores/useMapStore';
import type { PolygonElement } from '@/stores/useMapStore';

/**
 * PolygonTool — Click to add vertices, double-click (or click near first
 * vertex) to close the polygon.  Uses MapLibre GeoJSON source + fill layer.
 */
export default function PolygonTool() {
  const mapInstance = useMapStore((s) => s.mapInstance);
  const activeTool = useMapStore((s) => s.activeTool);
  const selectedColor = useMapStore((s) => s.selectedColor);
  const addElement = useMapStore((s) => s.addElement);
  const selectElement = useMapStore((s) => s.selectElement);
  const generateId = useMapStore((s) => s.generateId);

  const [vertices, setVertices] = useState<[number, number][]>([]);
  const previewSourceId = useRef('polygon-preview-src');
  const previewFillId = useRef('polygon-preview-fill');
  const previewLineId = useRef('polygon-preview-line');
  const isDrawing = useRef(false);

  const CLOSE_THRESHOLD = 15; // pixels

  /* ── Ensure preview source + layers exist ── */
  const ensurePreviewLayers = useCallback(() => {
    if (!mapInstance) return;

    if (!mapInstance.getSource(previewSourceId.current)) {
      mapInstance.addSource(previewSourceId.current, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
    }

    if (!mapInstance.getLayer(previewFillId.current)) {
      mapInstance.addLayer({
        id: previewFillId.current,
        type: 'fill',
        source: previewSourceId.current,
        paint: {
          'fill-color': selectedColor,
          'fill-opacity': 0.25,
        },
        filter: ['==', '$type', 'Polygon'],
      });
    }

    if (!mapInstance.getLayer(previewLineId.current)) {
      mapInstance.addLayer({
        id: previewLineId.current,
        type: 'line',
        source: previewSourceId.current,
        paint: {
          'line-color': selectedColor,
          'line-width': 2,
          'line-dasharray': [4, 3],
        },
      });
    }
  }, [mapInstance, selectedColor]);

  /* ── Update preview geometry ── */
  const updatePreview = useCallback(
    (pts: [number, number][], cursor?: [number, number]) => {
      if (!mapInstance) return;
      const src = mapInstance.getSource(previewSourceId.current);
      if (!src || !('setData' in src)) return;

      const allPts = cursor ? [...pts, cursor] : pts;

      if (allPts.length < 2) {
        (src as maplibregl.GeoJSONSource).setData({
          type: 'FeatureCollection',
          features:
            allPts.length === 1
              ? [
                  {
                    type: 'Feature',
                    properties: {},
                    geometry: { type: 'Point', coordinates: allPts[0] },
                  },
                ]
              : [],
        });
        return;
      }

      const features: GeoJSON.Feature[] = [];

      /* Line connecting all points */
      features.push({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: [...allPts, allPts[0]], // close the ring visually
        },
      });

      /* Fill preview when >= 3 points */
      if (allPts.length >= 3) {
        features.push({
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Polygon',
            coordinates: [[...allPts, allPts[0]]],
          },
        });
      }

      (src as maplibregl.GeoJSONSource).setData({
        type: 'FeatureCollection',
        features,
      });
    },
    [mapInstance],
  );

  /* ── Commit polygon ── */
  const commitPolygon = useCallback(
    (pts: [number, number][]) => {
      if (!mapInstance || pts.length < 3) return;

      const id = generateId('poly');
      const sourceId = `polygon-src-${id}`;
      const layerId = `polygon-fill-${id}`;
      const outlineLayerId = `polygon-outline-${id}`;

      const ring: [number, number][] = [...pts, pts[0]]; // close the ring

      mapInstance.addSource(sourceId, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: { type: 'Polygon', coordinates: [ring] },
        } as GeoJSON.Feature,
      });

      mapInstance.addLayer({
        id: layerId,
        type: 'fill',
        source: sourceId,
        paint: {
          'fill-color': selectedColor,
          'fill-opacity': 0.5,
        },
      });

      mapInstance.addLayer({
        id: outlineLayerId,
        type: 'line',
        source: sourceId,
        paint: {
          'line-color': selectedColor,
          'line-width': 2,
        },
      });

      const polyEl: PolygonElement = {
        id,
        type: 'polygon',
        name: `Polygon (${pts.length} pts)`,
        visible: true,
        locked: false,
        opacity: 1,
        zIndex: 1,
        createdAt: Date.now(),
        points: pts,
        fillColor: selectedColor,
        fillOpacity: 0.5,
        borderColor: selectedColor,
        borderWidth: 2,
        closed: true,
      };

      addElement(polyEl);
      selectElement(id);

      /* Clear preview */
      updatePreview([], undefined);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mapInstance, selectedColor],
  );

  /* ── Is the click near the first vertex? ── */
  const isNearFirst = useCallback(
    (point: maplibregl.Point, firstCoord: [number, number]) => {
      if (!mapInstance) return false;
      const projected = mapInstance.project([firstCoord[0], firstCoord[1]]);
      const dx = point.x - projected.x;
      const dy = point.y - projected.y;
      return Math.sqrt(dx * dx + dy * dy) < CLOSE_THRESHOLD;
    },
    [mapInstance],
  );

  /* ── Click handler ── */
  const handleClick = useCallback(
    (e: maplibregl.MapMouseEvent) => {
      const pt: [number, number] = [e.lngLat.lng, e.lngLat.lat];

      setVertices((prev) => {
        /* If >= 3 vertices and click is near first → close */
        if (prev.length >= 3 && isNearFirst(e.point, prev[0])) {
          commitPolygon(prev);
          isDrawing.current = false;
          return [];
        }

        isDrawing.current = true;
        const next = [...prev, pt];
        updatePreview(next);
        return next;
      });
    },
    [isNearFirst, commitPolygon, updatePreview],
  );

  /* ── Double-click to close ── */
  const handleDblClick = useCallback(
    (e: maplibregl.MapMouseEvent) => {
      e.preventDefault();
      if (vertices.length < 3) return;
      commitPolygon(vertices);
      setVertices([]);
      isDrawing.current = false;
    },
    [vertices, commitPolygon],
  );

  /* ── Mouse move: update preview ── */
  const handleMouseMove = useCallback(
    (e: maplibregl.MapMouseEvent) => {
      if (!isDrawing.current || vertices.length === 0) return;
      updatePreview(vertices, [e.lngLat.lng, e.lngLat.lat]);
    },
    [vertices, updatePreview],
  );

  /* ── Attach / detach ── */
  useEffect(() => {
    if (!mapInstance || activeTool !== 'polygon') {
      if (mapInstance) {
        try {
          if (mapInstance.getLayer(previewFillId.current))
            mapInstance.removeLayer(previewFillId.current);
          if (mapInstance.getLayer(previewLineId.current))
            mapInstance.removeLayer(previewLineId.current);
          if (mapInstance.getSource(previewSourceId.current))
            mapInstance.removeSource(previewSourceId.current);
        } catch { /* swallow */ }
      }
      setVertices([]);
      isDrawing.current = false;
      return;
    }

    ensurePreviewLayers();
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
  }, [mapInstance, activeTool, handleClick, handleDblClick, handleMouseMove, ensurePreviewLayers]);

  /* ── Escape to cancel ── */
  useEffect(() => {
    if (activeTool !== 'polygon') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setVertices([]);
        isDrawing.current = false;
        updatePreview([], undefined);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTool, updatePreview]);

  return null; // Logic-only
}
