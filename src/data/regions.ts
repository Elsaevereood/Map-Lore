/**
 * MapLore — Region Presets
 * ========================
 * Pre-configured camera positions that frame specific geographic regions.
 * Used in the "Choose a Region" step of the new-project wizard and
 * accessible from the region picker dropdown at any time.
 */

import type { RegionPreset } from '@/types/map.types';

/** All available region presets, ordered roughly by geographic scope. */
export const regionPresets: RegionPreset[] = [
  {
    id: 'world',
    name: 'World',
    center: [20, 0],
    zoom: 2,
  },
  {
    id: 'europe',
    name: 'Europe',
    center: [15, 50],
    zoom: 4,
  },
  {
    id: 'asia',
    name: 'Asia',
    center: [90, 35],
    zoom: 3,
  },
  {
    id: 'south-asia',
    name: 'South Asia',
    center: [78, 22],
    zoom: 4.5,
  },
  {
    id: 'middle-east',
    name: 'Middle East',
    center: [45, 30],
    zoom: 4.5,
  },
  {
    id: 'east-asia',
    name: 'East Asia',
    center: [115, 35],
    zoom: 4,
  },
  {
    id: 'southeast-asia',
    name: 'Southeast Asia',
    center: [110, 5],
    zoom: 4,
  },
  {
    id: 'africa',
    name: 'Africa',
    center: [20, 0],
    zoom: 3.5,
  },
  {
    id: 'north-america',
    name: 'North America',
    center: [-100, 45],
    zoom: 3.5,
  },
  {
    id: 'south-america',
    name: 'South America',
    center: [-60, -15],
    zoom: 3.5,
  },
  {
    id: 'central-asia',
    name: 'Central Asia',
    center: [65, 42],
    zoom: 4.5,
  },
  {
    id: 'mediterranean',
    name: 'Mediterranean',
    center: [20, 38],
    zoom: 5,
  },
  {
    id: 'balkans',
    name: 'Balkans',
    center: [22, 43],
    zoom: 6,
  },
  {
    id: 'scandinavia',
    name: 'Scandinavia',
    center: [15, 63],
    zoom: 4.5,
  },
  {
    id: 'british-isles',
    name: 'British Isles',
    center: [-3, 54],
    zoom: 5.5,
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Look up a region preset by its id.
 * @returns The matching RegionPreset, or `undefined` if not found.
 */
export function getRegionById(id: string): RegionPreset | undefined {
  return regionPresets.find((r) => r.id === id);
}

/**
 * Return the default region used when no selection has been made.
 */
export function getDefaultRegion(): RegionPreset {
  return regionPresets[0]; // "World"
}
