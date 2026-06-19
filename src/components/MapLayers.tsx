'use client';

/* ─────────────────────────────────────────────────────────────
   MapLore – MapLayers
   Manages data layer resolution switching based on zoom level.
   - Zoom 1-4  → ne_110m  (low-res countries)
   - Zoom 5-7  → ne_50m   (medium-res, same source for v1)
   - Zoom 8+   → admin-1  (future: state/province level)

   This is a headless component — it renders nothing visible
   but subscribes to map zoom changes and swaps layer sources.
   ───────────────────────────────────────────────────────────── */

import { useEffect, useRef, useCallback } from 'react';
import { useMapStore } from '@/stores/useMapStore';

/* ── Data source URLs ────────────────────────────────────── */

const SOURCES = {
  ne_110m:
    'https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_admin_0_countries.geojson',
  // In v1 we re-use the same source for medium zoom.
  // Replace with ne_50m URL when available.
  ne_50m:
    'https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_admin_0_countries.geojson',
} as const;

/* ── Layer IDs managed by this component ─────────────────── */

const LOW_RES_SOURCE = 'countries-110m';
const MED_RES_SOURCE = 'countries-50m';

const LOW_RES_FILL = 'countries-fill-110m';
const LOW_RES_LINE = 'countries-line-110m';
const MED_RES_FILL = 'countries-fill-50m';
const MED_RES_LINE = 'countries-line-50m';

/* ── Zoom breakpoints ────────────────────────────────────── */

type ZoomTier = 'low' | 'medium' | 'high';

function getZoomTier(zoom: number): ZoomTier {
  if (zoom < 5) return 'low';
  if (zoom < 8) return 'medium';
  return 'high';
}

/* ── Component ───────────────────────────────────────────── */

export default function MapLayers() {
  const mapInstance = useMapStore((s) => s.mapInstance);
  const currentTierRef = useRef<ZoomTier | null>(null);
  const sourcesLoadedRef = useRef(false);

  /* ────────────────────────────────────────────────────────
     Ensure both GeoJSON sources exist. Called once after
     the map style has loaded.
     ──────────────────────────────────────────────────────── */
  const ensureSources = useCallback(
    async (map: any) => {
      if (sourcesLoadedRef.current) return;

      try {
        // ── Low-res source ──
        if (!map.getSource(LOW_RES_SOURCE)) {
          const res110 = await fetch(SOURCES.ne_110m);
          if (!res110.ok) throw new Error(`110m fetch failed: ${res110.status}`);
          const geojson110 = await res110.json();

          // Assign stable ids for feature-state
          let id = 0;
          for (const f of geojson110.features) f.id = id++;

          map.addSource(LOW_RES_SOURCE, {
            type: 'geojson',
            data: geojson110,
            generateId: true,
          });
        }

        // ── Medium-res source (same data for v1) ──
        if (!map.getSource(MED_RES_SOURCE)) {
          const res50 = await fetch(SOURCES.ne_50m);
          if (!res50.ok) throw new Error(`50m fetch failed: ${res50.status}`);
          const geojson50 = await res50.json();

          let id = 0;
          for (const f of geojson50.features) f.id = id++;

          map.addSource(MED_RES_SOURCE, {
            type: 'geojson',
            data: geojson50,
            generateId: true,
          });
        }

        // ── Low-res layers (zoom 0 – 4.99) ──
        if (!map.getLayer(LOW_RES_FILL)) {
          map.addLayer({
            id: LOW_RES_FILL,
            type: 'fill',
            source: LOW_RES_SOURCE,
            minzoom: 0,
            maxzoom: 5,
            paint: {
              'fill-color': 'transparent',
              'fill-opacity': 0,
            },
          });
        }

        if (!map.getLayer(LOW_RES_LINE)) {
          map.addLayer({
            id: LOW_RES_LINE,
            type: 'line',
            source: LOW_RES_SOURCE,
            minzoom: 0,
            maxzoom: 5,
            paint: {
              'line-color': 'rgba(255, 255, 255, 0.2)',
              'line-width': 0.5,
            },
          });
        }

        // ── Medium-res layers (zoom 5 – 7.99) ──
        if (!map.getLayer(MED_RES_FILL)) {
          map.addLayer({
            id: MED_RES_FILL,
            type: 'fill',
            source: MED_RES_SOURCE,
            minzoom: 5,
            maxzoom: 8,
            paint: {
              'fill-color': 'transparent',
              'fill-opacity': 0,
            },
          });
        }

        if (!map.getLayer(MED_RES_LINE)) {
          map.addLayer({
            id: MED_RES_LINE,
            type: 'line',
            source: MED_RES_SOURCE,
            minzoom: 5,
            maxzoom: 8,
            paint: {
              'line-color': 'rgba(255, 255, 255, 0.25)',
              'line-width': 0.7,
            },
          });
        }

        sourcesLoadedRef.current = true;
      } catch (err) {
        console.error('[MapLore/MapLayers] Failed to load layer data:', err);
      }
    },
    [],
  );

  /* ────────────────────────────────────────────────────────
     Update highlight paint on the visible fill layer.
     We mirror the same data-driven expression used by
     MapCanvas so highlights persist across zoom tiers.
     ──────────────────────────────────────────────────────── */
  const syncHighlights = useCallback(
    (map: any) => {
      const { highlightedCountries } = useMapStore.getState();
      const entries = Object.entries(highlightedCountries);

      const fillColor =
        entries.length === 0
          ? 'transparent'
          : (() => {
              const expr: any[] = ['match', ['get', 'ISO_A3']];
              for (const [code, { color }] of entries) {
                expr.push(code, color);
              }
              expr.push('transparent');
              return expr;
            })();

      const fillOpacity =
        entries.length === 0
          ? 0
          : (() => {
              const expr: any[] = ['match', ['get', 'ISO_A3']];
              for (const [code, { opacity }] of entries) {
                expr.push(code, opacity);
              }
              expr.push(0);
              return expr;
            })();

      // Apply to every managed fill layer that exists
      for (const layerId of [LOW_RES_FILL, MED_RES_FILL]) {
        if (map.getLayer(layerId)) {
          try {
            map.setPaintProperty(layerId, 'fill-color', fillColor);
            map.setPaintProperty(layerId, 'fill-opacity', fillOpacity);
          } catch {
            // Layer might not be ready yet — safe to ignore
          }
        }
      }
    },
    [],
  );

  /* ────────────────────────────────────────────────────────
     Main effect — attach to map instance.
     ──────────────────────────────────────────────────────── */
  useEffect(() => {
    if (!mapInstance) return;
    const map = mapInstance;

    const setup = () => {
      ensureSources(map);

      // Sync highlights once sources are loaded
      const waitForSources = setInterval(() => {
        if (sourcesLoadedRef.current) {
          clearInterval(waitForSources);
          syncHighlights(map);
        }
      }, 200);

      // Clean up the polling interval after 10 s max
      setTimeout(() => clearInterval(waitForSources), 10_000);
    };

    // If style is already loaded, setup immediately
    if (map.isStyleLoaded()) {
      setup();
    } else {
      map.on('load', setup);
    }

    /* ── Zoom change listener ──────────────────────────── */
    const onZoom = () => {
      const zoom = map.getZoom();
      const tier = getZoomTier(zoom);

      if (tier !== currentTierRef.current) {
        currentTierRef.current = tier;

        // Re-apply highlights to the now-visible fill layer
        if (sourcesLoadedRef.current) {
          syncHighlights(map);
        }
      }
    };

    map.on('zoomend', onZoom);

    let prevHighlights = useMapStore.getState().highlightedCountries;
    const unsubHighlights = useMapStore.subscribe((state) => {
      if (state.highlightedCountries !== prevHighlights) {
        prevHighlights = state.highlightedCountries;
        if (sourcesLoadedRef.current) {
          syncHighlights(map);
        }
      }
    });

    return () => {
      map.off('zoomend', onZoom);
      if (typeof unsubHighlights === 'function') unsubHighlights();
    };
  }, [mapInstance, ensureSources, syncHighlights]);

  // Headless component — no DOM output
  return null;
}
