'use client';

/* ─────────────────────────────────────────────────────────────
   MapLore – MapCanvas
   Core MapLibre GL JS canvas — full-screen, dark-themed,
   click-to-highlight, hover glow, data-driven fills.
   ───────────────────────────────────────────────────────────── */

import { useEffect, useRef, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useMapStore } from '@/stores/useMapStore';

/* ── Constants ───────────────────────────────────────────── */

const COUNTRIES_GEOJSON_URL =
  'https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_admin_0_countries.geojson';

const OPENFREEMAP_STYLE =
  'https://tiles.openfreemap.org/styles/liberty';

const SOURCE_ID = 'countries';
const FILL_LAYER = 'countries-fill';
const BORDER_LAYER = 'countries-border';
const HOVER_LAYER = 'countries-hover';

const CURSOR_BY_TOOL: Record<string, string> = {
  select: 'default',
  highlight: 'pointer',
  label: 'crosshair',
  arrow: 'crosshair',
  polygon: 'crosshair',
  icon: 'copy',
  eraser: 'not-allowed',
  pan: 'grab',
  zoom: 'zoom-in',
};

/* ── Component ───────────────────────────────────────────── */

export default function MapCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const hoveredIdRef = useRef<string | number | null>(null);

  // ── Zustand selectors ──────────────────────────────────
  const setMapInstance = useMapStore((s) => s.setMapInstance);
  const activeTool = useMapStore((s) => s.activeTool);
  const highlightedCountries = useMapStore((s) => s.highlightedCountries);
  const setHoveredCountry = useMapStore((s) => s.setHoveredCountry);
  const highlightCountry = useMapStore((s) => s.highlightCountry);
  const unhighlightCountry = useMapStore((s) => s.unhighlightCountry);

  /* ────────────────────────────────────────────────────────
     Build data-driven fill-color expression from the
     highlighted countries record.
     ──────────────────────────────────────────────────────── */
  const buildFillExpression = useCallback(
    (countries: Record<string, { color: string; opacity: number }>) => {
      const entries = Object.entries(countries);
      if (entries.length === 0) return 'transparent';

      // ['match', ['get','ISO_A3'], 'IND','#ff6600', 'CHN','#ff3366', 'transparent']
      const matchExpr: any[] = ['match', ['get', 'ISO_A3']];
      for (const [code, { color }] of entries) {
        matchExpr.push(code, color);
      }
      matchExpr.push('transparent'); // fallback
      return matchExpr;
    },
    [],
  );

  /* ────────────────────────────────────────────────────────
     Build data-driven fill-opacity expression.
     ──────────────────────────────────────────────────────── */
  const buildOpacityExpression = useCallback(
    (countries: Record<string, { color: string; opacity: number }>) => {
      const entries = Object.entries(countries);
      if (entries.length === 0) return 0;

      const matchExpr: any[] = ['match', ['get', 'ISO_A3']];
      for (const [code, { opacity }] of entries) {
        matchExpr.push(code, opacity);
      }
      matchExpr.push(0); // fallback
      return matchExpr;
    },
    [],
  );

  /* ────────────────────────────────────────────────────────
     Initialise the map ONCE.
     ──────────────────────────────────────────────────────── */
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: OPENFREEMAP_STYLE,
      center: [20, 20],
      zoom: 2.5,
      bearing: 0,
      pitch: 0,
      ...( { preserveDrawingBuffer: true } as any ), // needed for canvas export / screenshots
      dragPan: true,
      scrollZoom: true,
      dragRotate: true,
      touchPitch: true,
      attributionControl: false,
    });

    // Dark-themed attribution (bottom-right, low-key)
    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-right',
    );

    // Nav controls in top-right
    map.addControl(new maplibregl.NavigationControl(), 'top-right');

    map.on('load', async () => {
      /* ── 1. Fetch & add Natural Earth countries source ── */
      try {
        const res = await fetch(COUNTRIES_GEOJSON_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const geojson = await res.json();

        // Add an 'id' to each feature so hover state works
        let featureId = 0;
        for (const f of geojson.features) {
          f.id = featureId++;
        }

        map.addSource(SOURCE_ID, {
          type: 'geojson',
          data: geojson,
          generateId: true,
        });

        /* ── 2. Fill layer (transparent by default) ──────── */
        map.addLayer({
          id: FILL_LAYER,
          type: 'fill',
          source: SOURCE_ID,
          paint: {
            'fill-color': 'transparent',
            'fill-opacity': 0,
          },
        });

        /* ── 3. Border layer ─────────────────────────────── */
        map.addLayer({
          id: BORDER_LAYER,
          type: 'line',
          source: SOURCE_ID,
          paint: {
            'line-color': 'rgba(255, 255, 255, 0.25)',
            'line-width': 0.5,
          },
        });

        /* ── 4. Hover highlight layer ────────────────────── */
        map.addLayer({
          id: HOVER_LAYER,
          type: 'line',
          source: SOURCE_ID,
          paint: {
            'line-color': 'rgba(255, 255, 255, 0.6)',
            'line-width': [
              'case',
              ['boolean', ['feature-state', 'hover'], false],
              2.5,
              0,
            ],
          },
        });
      } catch (err) {
        console.error('[MapLore] Failed to load countries GeoJSON:', err);
      }

      /* ── Store the map instance ────────────────────────── */
      mapRef.current = map;
      setMapInstance(map);
    });

    /* ──────────────────────────────────────────────────────
       Event handlers
       ────────────────────────────────────────────────────── */

    /* Click on countries-fill */
    map.on('click', FILL_LAYER, (e) => {
      if (!e.features || e.features.length === 0) return;
      const feature = e.features[0];
      const props = feature.properties;
      if (!props) return;

      const isoCode = props.ISO_A3 || props.iso_a3 || props.ADM0_A3;
      const countryName = props.NAME || props.name || props.ADMIN || '';

      if (!isoCode) return;

      // Dispatch based on active tool
      const tool = useMapStore.getState().activeTool;
      const highlighted = useMapStore.getState().highlightedCountries;

      if (tool === 'highlight') {
        if (highlighted[isoCode]) {
          unhighlightCountry(isoCode);
        } else {
          // Default highlight colour — the property panel can change it
          highlightCountry(isoCode, '#4a9eff', 0.6);
        }
      }

      if (tool === 'select') {
        // Could dispatch a country-select event in the future
        console.log('[MapLore] Selected country:', isoCode, countryName);
      }
    });

    /* Hover enter */
    map.on('mousemove', FILL_LAYER, (e) => {
      if (!e.features || e.features.length === 0) return;
      const feature = e.features[0];
      const featureId = feature.id as number | undefined;
      const isoCode = feature.properties?.ISO_A3 || feature.properties?.iso_a3;

      // Clear previous hover
      if (hoveredIdRef.current !== null && hoveredIdRef.current !== featureId) {
        map.setFeatureState(
          { source: SOURCE_ID, id: hoveredIdRef.current },
          { hover: false },
        );
      }

      if (featureId !== undefined) {
        hoveredIdRef.current = featureId;
        map.setFeatureState(
          { source: SOURCE_ID, id: featureId },
          { hover: true },
        );
      }

      if (isoCode) {
        setHoveredCountry(isoCode);
      }
    });

    /* Hover leave */
    map.on('mouseleave', FILL_LAYER, () => {
      if (hoveredIdRef.current !== null) {
        map.setFeatureState(
          { source: SOURCE_ID, id: hoveredIdRef.current },
          { hover: false },
        );
        hoveredIdRef.current = null;
      }
      setHoveredCountry(null);
    });

    /* ── Cleanup ─────────────────────────────────────────── */
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ────────────────────────────────────────────────────────
     Sync highlighted countries → map paint properties.
     ──────────────────────────────────────────────────────── */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    if (!map.getLayer(FILL_LAYER)) return;

    try {
      map.setPaintProperty(
        FILL_LAYER,
        'fill-color',
        buildFillExpression(highlightedCountries),
      );
      map.setPaintProperty(
        FILL_LAYER,
        'fill-opacity',
        buildOpacityExpression(highlightedCountries),
      );
    } catch (err) {
      console.error('[MapLore] Failed to update highlight paint:', err);
    }
  }, [highlightedCountries, buildFillExpression, buildOpacityExpression]);

  /* ────────────────────────────────────────────────────────
     Cursor changes based on active tool.
     ──────────────────────────────────────────────────────── */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const canvas = map.getCanvas();
    canvas.style.cursor = CURSOR_BY_TOOL[activeTool] ?? 'default';
  }, [activeTool]);

  /* ────────────────────────────────────────────────────────
     Render
     ──────────────────────────────────────────────────────── */
  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'absolute',
        inset: 0,
      }}
    />
  );
}
