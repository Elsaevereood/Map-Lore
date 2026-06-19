/**
 * MapLore — Map Templates
 * ========================
 * 10 curated visual themes for the map canvas.
 *
 * Each template provides:
 * - Color palette (ocean, land, borders, labels)
 * - Typography settings
 * - A `getStyle()` helper that returns a MapLibre GL style object
 *   based on OpenFreeMap's positron/bright/liberty tiles, with
 *   per-template color overrides injected as layer paint properties.
 *
 * The styles use OpenFreeMap tile sources (free, no key required).
 */

import type { MapTemplate } from '@/types/map.types';

// ---------------------------------------------------------------------------
// Base tile source shared across all templates
// ---------------------------------------------------------------------------

const OPENMAPTILES_SOURCE = {
  openmaptiles: {
    type: 'vector' as const,
    url: 'https://tiles.openfreemap.org/planet',
  },
};

// ---------------------------------------------------------------------------
// Helper — build a complete MapLibre style object
// ---------------------------------------------------------------------------

/**
 * Construct a minimal but functional MapLibre GL style from template colors.
 * This generates the essential layers (water, land, boundaries, labels)
 * so each template can have a unique look without shipping 10 full style JSONs.
 */
function buildStyle(opts: {
  oceanColor: string;
  landColor: string;
  borderColor: string;
  borderWidth: number;
  labelColor: string;
  fontFamily: string;
  /** Optional secondary land color for hillshade / relief. */
  reliefColor?: string;
  /** Optional label halo color for readability. */
  labelHaloColor?: string;
  /** Optional label halo width. */
  labelHaloWidth?: number;
}): Record<string, any> {
  const haloColor = opts.labelHaloColor ?? 'rgba(0,0,0,0)';
  const haloWidth = opts.labelHaloWidth ?? 0;

  return {
    version: 8,
    name: 'maplore-custom',
    sources: OPENMAPTILES_SOURCE,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sprite: 'https://tiles.openfreemap.org/sprites/liberty/sprite',
    layers: [
      // Background (ocean)
      {
        id: 'background',
        type: 'background',
        paint: {
          'background-color': opts.oceanColor,
        },
      },
      // Land polygons
      {
        id: 'landcover',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        paint: {
          'fill-color': opts.reliefColor ?? opts.landColor,
          'fill-opacity': 0.3,
        },
      },
      {
        id: 'land',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landuse',
        paint: {
          'fill-color': opts.landColor,
          'fill-opacity': 0.15,
        },
      },
      // Water polygons (lakes, rivers)
      {
        id: 'water',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'fill-color': opts.oceanColor,
        },
      },
      // Country boundaries
      {
        id: 'boundary-land-level-2',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'boundary',
        filter: ['==', 'admin_level', 2],
        paint: {
          'line-color': opts.borderColor,
          'line-width': opts.borderWidth,
          'line-opacity': 0.8,
        },
      },
      // Sub-national boundaries (states / provinces)
      {
        id: 'boundary-land-level-4',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'boundary',
        filter: ['==', 'admin_level', 4],
        paint: {
          'line-color': opts.borderColor,
          'line-width': Math.max(0.5, opts.borderWidth * 0.5),
          'line-opacity': 0.35,
          'line-dasharray': [3, 2],
        },
      },
      // Country labels
      {
        id: 'place-country',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        filter: ['==', 'class', 'country'],
        layout: {
          'text-field': '{name:latin}',
          'text-font': [opts.fontFamily],
          'text-size': 14,
          'text-transform': 'uppercase',
          'text-letter-spacing': 0.15,
          'text-max-width': 8,
        },
        paint: {
          'text-color': opts.labelColor,
          'text-halo-color': haloColor,
          'text-halo-width': haloWidth,
        },
      },
      // City labels
      {
        id: 'place-city',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        filter: ['==', 'class', 'city'],
        layout: {
          'text-field': '{name:latin}',
          'text-font': [opts.fontFamily],
          'text-size': 12,
          'text-max-width': 8,
        },
        paint: {
          'text-color': opts.labelColor,
          'text-halo-color': haloColor,
          'text-halo-width': haloWidth,
          'text-opacity': 0.85,
        },
      },
      // Water labels
      {
        id: 'water-name',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'water_name',
        layout: {
          'text-field': '{name:latin}',
          'text-font': [opts.fontFamily],
          'text-size': 12,
          'text-letter-spacing': 0.2,
          'symbol-placement': 'point',
        },
        paint: {
          'text-color': opts.labelColor,
          'text-opacity': 0.6,
        },
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// Template definitions
// ---------------------------------------------------------------------------

/** All 10 built-in map templates. */
export const mapTemplates: MapTemplate[] = [
  // 1 — Cinematic Relief
  {
    id: 'cinematic-relief',
    name: 'Cinematic Relief',
    description:
      'Warm browns and earthy tones with white borders and a deep blue ocean. The go-to choice for cinematic history videos.',
    thumbnail: '🏔️',
    oceanColor: '#1a2744',
    landColor: '#c4a882',
    borderColor: '#ffffff',
    borderWidth: 1.5,
    fontFamily: 'EB Garamond',
    labelColor: '#ffffff',
    style: buildStyle({
      oceanColor: '#1a2744',
      landColor: '#c4a882',
      borderColor: '#ffffff',
      borderWidth: 1.5,
      labelColor: '#ffffff',
      fontFamily: 'Noto Serif',
      reliefColor: '#a68b6b',
      labelHaloColor: 'rgba(26,39,68,0.7)',
      labelHaloWidth: 1.5,
    }),
  },

  // 2 — Painted Atlas
  {
    id: 'painted-atlas',
    name: 'Painted Atlas',
    description:
      'Muted warm palette with italic serif labels and a soft light-blue ocean. Feels like an illustrated textbook.',
    thumbnail: '🎨',
    oceanColor: '#b8d4e3',
    landColor: '#e8dcc8',
    borderColor: '#6b5c4d',
    borderWidth: 1.0,
    fontFamily: 'EB Garamond',
    labelColor: '#3d3229',
    style: buildStyle({
      oceanColor: '#b8d4e3',
      landColor: '#e8dcc8',
      borderColor: '#6b5c4d',
      borderWidth: 1.0,
      labelColor: '#3d3229',
      fontFamily: 'Noto Serif',
      labelHaloColor: 'rgba(232,220,200,0.8)',
      labelHaloWidth: 1.2,
    }),
  },

  // 3 — Parchment Ancient
  {
    id: 'parchment-ancient',
    name: 'Parchment Ancient',
    description:
      'Aged parchment tones with a sepia palette and serif fonts. Perfect for ancient and medieval history.',
    thumbnail: '📜',
    oceanColor: '#c8b99a',
    landColor: '#e6d5b8',
    borderColor: '#8b7355',
    borderWidth: 1.2,
    fontFamily: 'EB Garamond',
    labelColor: '#5c4a32',
    style: buildStyle({
      oceanColor: '#c8b99a',
      landColor: '#e6d5b8',
      borderColor: '#8b7355',
      borderWidth: 1.2,
      labelColor: '#5c4a32',
      fontFamily: 'Noto Serif',
      reliefColor: '#d4c4a0',
      labelHaloColor: 'rgba(230,213,184,0.7)',
      labelHaloWidth: 1.0,
    }),
  },

  // 4 — Flat Political
  {
    id: 'flat-political',
    name: 'Flat Political',
    description:
      'Clean flat color fills with geometric sans-serif labels. A modern, no-frills political map style.',
    thumbnail: '🗺️',
    oceanColor: '#dce9f5',
    landColor: '#f0f0f0',
    borderColor: '#999999',
    borderWidth: 1.0,
    fontFamily: 'Inter',
    labelColor: '#333333',
    style: buildStyle({
      oceanColor: '#dce9f5',
      landColor: '#f0f0f0',
      borderColor: '#999999',
      borderWidth: 1.0,
      labelColor: '#333333',
      fontFamily: 'Noto Sans',
      labelHaloColor: 'rgba(240,240,240,0.9)',
      labelHaloWidth: 1.0,
    }),
  },

  // 5 — Satellite Modern
  {
    id: 'satellite-modern',
    name: 'Satellite Modern',
    description:
      'Dark ocean backdrop with crisp white labels and subtle shadows. Ideal for modern geopolitics and conflicts.',
    thumbnail: '🛰️',
    oceanColor: '#0d1b2a',
    landColor: '#1b2d3e',
    borderColor: '#4a6f8a',
    borderWidth: 1.0,
    fontFamily: 'Inter',
    labelColor: '#e0e0e0',
    style: buildStyle({
      oceanColor: '#0d1b2a',
      landColor: '#1b2d3e',
      borderColor: '#4a6f8a',
      borderWidth: 1.0,
      labelColor: '#e0e0e0',
      fontFamily: 'Noto Sans',
      labelHaloColor: 'rgba(13,27,42,0.8)',
      labelHaloWidth: 1.5,
    }),
  },

  // 6 — Dark Cinematic
  {
    id: 'dark-cinematic',
    name: 'Dark Cinematic',
    description:
      'Dark charcoal land with glowing highlights on a near-black ocean. Dramatic and moody.',
    thumbnail: '🌑',
    oceanColor: '#0a0e14',
    landColor: '#1c1f26',
    borderColor: '#3a3f4b',
    borderWidth: 0.8,
    fontFamily: 'Inter',
    labelColor: '#c0c0c0',
    style: buildStyle({
      oceanColor: '#0a0e14',
      landColor: '#1c1f26',
      borderColor: '#3a3f4b',
      borderWidth: 0.8,
      labelColor: '#c0c0c0',
      fontFamily: 'Noto Sans',
      labelHaloColor: 'rgba(10,14,20,0.9)',
      labelHaloWidth: 1.5,
    }),
  },

  // 7 — Vintage Atlas
  {
    id: 'vintage-atlas',
    name: 'Vintage Atlas',
    description:
      'Cream background with classical serif typography and warm muted tones. Timeless elegance.',
    thumbnail: '🗞️',
    oceanColor: '#a3bfcf',
    landColor: '#f5eedc',
    borderColor: '#7a6855',
    borderWidth: 1.0,
    fontFamily: 'EB Garamond',
    labelColor: '#4a3c2e',
    style: buildStyle({
      oceanColor: '#a3bfcf',
      landColor: '#f5eedc',
      borderColor: '#7a6855',
      borderWidth: 1.0,
      labelColor: '#4a3c2e',
      fontFamily: 'Noto Serif',
      labelHaloColor: 'rgba(245,238,220,0.8)',
      labelHaloWidth: 1.0,
    }),
  },

  // 8 — Minimalist
  {
    id: 'minimalist',
    name: 'Minimalist',
    description:
      'White background with single-color fills and thin borders. Clean, presentation-ready.',
    thumbnail: '⬜',
    oceanColor: '#ffffff',
    landColor: '#f5f5f5',
    borderColor: '#cccccc',
    borderWidth: 0.8,
    fontFamily: 'Inter',
    labelColor: '#555555',
    style: buildStyle({
      oceanColor: '#ffffff',
      landColor: '#f5f5f5',
      borderColor: '#cccccc',
      borderWidth: 0.8,
      labelColor: '#555555',
      fontFamily: 'Noto Sans',
      labelHaloColor: 'rgba(255,255,255,0.9)',
      labelHaloWidth: 1.0,
    }),
  },

  // 9 — Bold Relief 3D
  {
    id: 'bold-relief-3d',
    name: 'Bold Relief 3D',
    description:
      'Vivid colors — pink, green, orange — on a gray ocean with thick terrain shading. High-impact visual punch.',
    thumbnail: '🌋',
    oceanColor: '#6b7b8d',
    landColor: '#e8c87a',
    borderColor: '#ffffff',
    borderWidth: 2.0,
    fontFamily: 'Inter',
    labelColor: '#ffffff',
    style: buildStyle({
      oceanColor: '#6b7b8d',
      landColor: '#e8c87a',
      borderColor: '#ffffff',
      borderWidth: 2.0,
      labelColor: '#ffffff',
      fontFamily: 'Noto Sans Bold',
      reliefColor: '#90b06a',
      labelHaloColor: 'rgba(107,123,141,0.7)',
      labelHaloWidth: 1.5,
    }),
  },

  // 10 — Battle Map Classic
  {
    id: 'battle-map-classic',
    name: 'Battle Map Classic',
    description:
      'Muted terrain with faction-ready colors, grid lines, and a military aesthetic. Built for war documentaries.',
    thumbnail: '⚔️',
    oceanColor: '#2a3a4a',
    landColor: '#3d4a3c',
    borderColor: '#8a8a6e',
    borderWidth: 1.2,
    fontFamily: 'Inter',
    labelColor: '#d4d4aa',
    style: buildStyle({
      oceanColor: '#2a3a4a',
      landColor: '#3d4a3c',
      borderColor: '#8a8a6e',
      borderWidth: 1.2,
      labelColor: '#d4d4aa',
      fontFamily: 'Noto Sans',
      reliefColor: '#4a5a48',
      labelHaloColor: 'rgba(42,58,74,0.7)',
      labelHaloWidth: 1.2,
    }),
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Look up a template by its id.
 * @returns The matching MapTemplate, or `undefined` if not found.
 */
export function getTemplateById(id: string): MapTemplate | undefined {
  return mapTemplates.find((t) => t.id === id);
}

/**
 * Return the default template used when no selection has been made.
 */
export function getDefaultTemplate(): MapTemplate {
  return mapTemplates[0]; // "Cinematic Relief"
}

/**
 * Given a template, return the MapLibre style object ready to pass to
 * `new maplibregl.Map({ style: ... })`.
 */
export function getMapLibreStyle(template: MapTemplate): Record<string, any> {
  return template.style;
}
