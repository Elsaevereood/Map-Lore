/**
 * MapLore — Icon Library
 * =======================
 * 20 military / historical SVG icons for placing markers on the map.
 *
 * Each icon is stored as an SVG `d` path attribute drawn inside a
 * 32×32 viewBox. The paths are designed to be clean and legible even
 * at small sizes. They can be scaled, rotated, and tinted via the
 * editor's icon element properties.
 */

import type { IconDefinition } from '@/types/map.types';

export const iconLibrary: IconDefinition[] = [
  // -----------------------------------------------------------------------
  // Military
  // -----------------------------------------------------------------------
  {
    id: 'infantry',
    name: 'Infantry Unit',
    category: 'military',
    defaultSize: 32,
    svgPath:
      'M8 28L16 4L24 28M10 20H22M6 28H10M22 28H26',
  },
  {
    id: 'cavalry',
    name: 'Cavalry Unit',
    category: 'military',
    defaultSize: 32,
    svgPath:
      'M16 2C12 2 8 6 8 10C8 14 12 18 16 18C20 18 24 14 24 10C24 6 20 2 16 2ZM10 18L6 28H10L14 22M22 18L26 28H22L18 22',
  },
  {
    id: 'artillery',
    name: 'Artillery Unit',
    category: 'military',
    defaultSize: 32,
    svgPath:
      'M4 24H28M8 24L16 8L24 24M12 24V20H20V24M14 8L16 4L18 8',
  },
  {
    id: 'navy-ship',
    name: 'Navy / Ship',
    category: 'military',
    defaultSize: 32,
    svgPath:
      'M4 22C4 22 8 26 16 26C24 26 28 22 28 22L26 18H6L4 22ZM16 6V18M12 10H20M10 14H22M16 2L18 6H14L16 2',
  },
  {
    id: 'aircraft',
    name: 'Aircraft',
    category: 'military',
    defaultSize: 32,
    svgPath:
      'M16 2L14 10L4 14L6 16L14 14L14 22L10 26L12 28L16 24L20 28L22 26L18 22L18 14L26 16L28 14L18 10L16 2Z',
  },
  {
    id: 'fort-castle',
    name: 'Fort / Castle',
    category: 'military',
    defaultSize: 32,
    svgPath:
      'M4 28H28V14H24V10H22V14H18V8H16V4H14V8H10V14H8V10H6V14H4V28ZM10 28V22H14V28M18 28V22H22V28M14 18H18V14H14V18',
  },
  {
    id: 'crossed-swords',
    name: 'Crossed Swords',
    category: 'military',
    defaultSize: 32,
    svgPath:
      'M6 4L26 28M26 4L6 28M4 6L8 4L6 8M28 6L24 4L26 8M4 26L8 28L6 24M28 26L24 28L26 24',
  },
  {
    id: 'shield',
    name: 'Shield',
    category: 'military',
    defaultSize: 32,
    svgPath:
      'M16 2L4 8V16C4 24 16 30 16 30C16 30 28 24 28 16V8L16 2ZM16 6L8 10V16C8 21 16 26 16 26C16 26 24 21 24 16V10L16 6',
  },
  {
    id: 'tent',
    name: 'Camp / Encampment',
    category: 'military',
    defaultSize: 32,
    svgPath:
      'M16 2L4 28H28L16 2ZM16 8L22 24H10L16 8ZM16 14V24M2 28H30',
  },
  {
    id: 'explosion',
    name: 'Explosion / Burst',
    category: 'military',
    defaultSize: 32,
    svgPath:
      'M16 2L18 10L26 6L22 14L30 16L22 18L26 26L18 22L16 30L14 22L6 26L10 18L2 16L10 14L6 6L14 10L16 2Z',
  },
  {
    id: 'supply-crate',
    name: 'Supply Crate',
    category: 'military',
    defaultSize: 32,
    svgPath:
      'M4 10H28V28H4V10ZM4 10L16 4L28 10M16 4V28M4 19H28M10 10V28M22 10V28',
  },
  {
    id: 'watchtower',
    name: 'Watch Tower',
    category: 'military',
    defaultSize: 32,
    svgPath:
      'M12 28H20V16H24L16 4L8 16H12V28ZM10 28H22M14 24H18M14 20H18',
  },

  // -----------------------------------------------------------------------
  // City & Capital
  // -----------------------------------------------------------------------
  {
    id: 'city-dot',
    name: 'City Dot',
    category: 'city',
    defaultSize: 32,
    svgPath:
      'M16 8A8 8 0 1 1 16 24A8 8 0 1 1 16 8Z',
  },
  {
    id: 'capital-star',
    name: 'Capital Star',
    category: 'capital',
    defaultSize: 32,
    svgPath:
      'M16 2L19.5 11.5L30 12L22 19.5L24.5 30L16 24L7.5 30L10 19.5L2 12L12.5 11.5L16 2Z',
  },
  {
    id: 'crown',
    name: 'Crown',
    category: 'capital',
    defaultSize: 32,
    svgPath:
      'M4 24H28V20L22 12L16 20L10 12L4 20V24ZM6 24V28H26V24M4 20L2 10L10 16L16 6L22 16L30 10L28 20',
  },

  // -----------------------------------------------------------------------
  // Port & Flag
  // -----------------------------------------------------------------------
  {
    id: 'port-anchor',
    name: 'Port / Anchor',
    category: 'port',
    defaultSize: 32,
    svgPath:
      'M16 4A4 4 0 1 1 16 12A4 4 0 1 1 16 4ZM16 12V28M8 28C8 22 12 18 16 18C20 18 24 22 24 28M12 18H20M10 24H22',
  },
  {
    id: 'flag-marker',
    name: 'Flag Marker',
    category: 'flag',
    defaultSize: 32,
    svgPath:
      'M8 2V30M8 2H26L22 10L26 18H8',
  },

  // -----------------------------------------------------------------------
  // General / Historical
  // -----------------------------------------------------------------------
  {
    id: 'ruins',
    name: 'Ruins',
    category: 'general',
    defaultSize: 32,
    svgPath:
      'M4 28H28M6 28V16L8 12V28M12 28V10L14 6V28M18 28V14L20 10V28M24 28V18L26 14V28M10 16H16M20 20H26',
  },
  {
    id: 'temple',
    name: 'Mosque / Temple',
    category: 'general',
    defaultSize: 32,
    svgPath:
      'M16 2C16 2 10 10 10 14H22C22 10 16 2 16 2ZM10 14V16H22V14M8 16H24V28H8V16ZM12 28V22H16V28M16 28V22H20V28M14 10A2 2 0 1 1 18 10',
  },
  {
    id: 'bridge',
    name: 'Bridge',
    category: 'general',
    defaultSize: 32,
    svgPath:
      'M2 20H30M6 20C6 14 10 10 16 10C22 10 26 14 26 20M10 20V28M22 20V28M6 20V28M26 20V28M2 16H6M26 16H30',
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Look up an icon by its id.
 */
export function getIconById(id: string): IconDefinition | undefined {
  return iconLibrary.find((icon) => icon.id === id);
}

/**
 * Return all icons in a given category.
 */
export function getIconsByCategory(
  category: IconDefinition['category'],
): IconDefinition[] {
  return iconLibrary.filter((icon) => icon.category === category);
}

/**
 * Return a list of all unique categories present in the library.
 */
export function getIconCategories(): IconDefinition['category'][] {
  return [...new Set(iconLibrary.map((icon) => icon.category))];
}

/**
 * Render a full SVG string for a given icon definition.
 *
 * @param icon  The icon definition.
 * @param size  Rendered size in px (defaults to icon.defaultSize).
 * @param color Fill / stroke color (defaults to currentColor).
 */
export function renderIconSvg(
  icon: IconDefinition,
  size: number = icon.defaultSize,
  color: string = 'currentColor',
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${icon.svgPath}"/></svg>`;
}
