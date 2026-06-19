/**
 * MapLore — Easing & Interpolation Utilities
 * ============================================
 * Pure math helpers used by the timeline engine to interpolate
 * between keyframe values over time.
 */

import type { EasingType } from '@/types/map.types';

// ---------------------------------------------------------------------------
// Easing functions  (t ∈ [0, 1] → [0, 1])
// ---------------------------------------------------------------------------

/** Map of easing names to their mathematical functions. */
export const easingFunctions: Record<EasingType, (t: number) => number> = {
  /**
   * Linear — constant velocity.
   */
  linear: (t: number): number => t,

  /**
   * Ease-in — accelerates from zero velocity (quadratic).
   */
  'ease-in': (t: number): number => t * t,

  /**
   * Ease-out — decelerates to zero velocity (quadratic).
   */
  'ease-out': (t: number): number => t * (2 - t),

  /**
   * Ease-in-out — accelerates then decelerates (quadratic).
   */
  'ease-in-out': (t: number): number =>
    t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,

  /**
   * Bounce — overshoots then settles, mimicking a bouncing ball.
   */
  bounce: (t: number): number => {
    const n1 = 7.5625;
    const d1 = 2.75;

    if (t < 1 / d1) {
      return n1 * t * t;
    } else if (t < 2 / d1) {
      const t2 = t - 1.5 / d1;
      return n1 * t2 * t2 + 0.75;
    } else if (t < 2.5 / d1) {
      const t2 = t - 2.25 / d1;
      return n1 * t2 * t2 + 0.9375;
    } else {
      const t2 = t - 2.625 / d1;
      return n1 * t2 * t2 + 0.984375;
    }
  },
};

// ---------------------------------------------------------------------------
// Numeric interpolation
// ---------------------------------------------------------------------------

/**
 * Interpolate between two numeric values using the given easing.
 *
 * @param from     Start value.
 * @param to       End value.
 * @param progress Raw progress (0–1). Clamped internally.
 * @param easing   Easing curve name.
 * @returns        Interpolated value.
 */
export function interpolate(
  from: number,
  to: number,
  progress: number,
  easing: EasingType = 'linear',
): number {
  const clamped = Math.max(0, Math.min(1, progress));
  const easedProgress = easingFunctions[easing](clamped);
  return from + (to - from) * easedProgress;
}

// ---------------------------------------------------------------------------
// Color interpolation
// ---------------------------------------------------------------------------

/**
 * Parse a CSS hex color (#RGB, #RRGGBB, or #RRGGBBAA) into [r, g, b, a].
 * Falls back to opaque black on invalid input.
 */
function parseHexColor(hex: string): [number, number, number, number] {
  let cleaned = hex.replace('#', '');

  // Expand shorthand (#RGB → #RRGGBB)
  if (cleaned.length === 3) {
    cleaned = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
  }

  const r = parseInt(cleaned.substring(0, 2), 16) || 0;
  const g = parseInt(cleaned.substring(2, 4), 16) || 0;
  const b = parseInt(cleaned.substring(4, 6), 16) || 0;
  const a =
    cleaned.length === 8
      ? parseInt(cleaned.substring(6, 8), 16) / 255
      : 1;

  return [r, g, b, a];
}

/**
 * Convert [r, g, b, a] back to a CSS hex string (#RRGGBB or #RRGGBBAA).
 */
function toHexColor(r: number, g: number, b: number, a: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const rr = clamp(r).toString(16).padStart(2, '0');
  const gg = clamp(g).toString(16).padStart(2, '0');
  const bb = clamp(b).toString(16).padStart(2, '0');

  if (a < 1) {
    const aa = clamp(a * 255)
      .toString(16)
      .padStart(2, '0');
    return `#${rr}${gg}${bb}${aa}`;
  }

  return `#${rr}${gg}${bb}`;
}

/**
 * Parse an `rgb()` or `rgba()` CSS color string into [r, g, b, a].
 */
function parseRgbColor(color: string): [number, number, number, number] | null {
  const match = color.match(
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)/,
  );
  if (!match) return null;
  return [
    parseInt(match[1], 10),
    parseInt(match[2], 10),
    parseInt(match[3], 10),
    match[4] !== undefined ? parseFloat(match[4]) : 1,
  ];
}

/**
 * Parse any supported CSS color string into [r, g, b, a].
 */
function parseColor(color: string): [number, number, number, number] {
  if (color.startsWith('#')) return parseHexColor(color);
  const rgb = parseRgbColor(color);
  if (rgb) return rgb;
  return [0, 0, 0, 1]; // fallback
}

/**
 * Interpolate between two CSS colors (hex or rgb/rgba) with easing.
 *
 * @param from     Start color (CSS hex or rgb/rgba).
 * @param to       End color (CSS hex or rgb/rgba).
 * @param progress Raw progress (0–1).
 * @param easing   Easing curve name (defaults to linear).
 * @returns        Interpolated color as a CSS hex string.
 */
export function interpolateColor(
  from: string,
  to: string,
  progress: number,
  easing: EasingType = 'linear',
): string {
  const [r1, g1, b1, a1] = parseColor(from);
  const [r2, g2, b2, a2] = parseColor(to);

  const clamped = Math.max(0, Math.min(1, progress));
  const t = easingFunctions[easing](clamped);

  return toHexColor(
    r1 + (r2 - r1) * t,
    g1 + (g2 - g1) * t,
    b1 + (b2 - b1) * t,
    a1 + (a2 - a1) * t,
  );
}

// ---------------------------------------------------------------------------
// Coordinate interpolation
// ---------------------------------------------------------------------------

/**
 * Interpolate between two [longitude, latitude] coordinates.
 *
 * @param from     Start coordinate.
 * @param to       End coordinate.
 * @param progress Raw progress (0–1).
 * @param easing   Easing curve name.
 * @returns        Interpolated [lng, lat].
 */
export function interpolateCoordinate(
  from: [number, number],
  to: [number, number],
  progress: number,
  easing: EasingType = 'linear',
): [number, number] {
  return [
    interpolate(from[0], to[0], progress, easing),
    interpolate(from[1], to[1], progress, easing),
  ];
}

// ---------------------------------------------------------------------------
// Generic value interpolation (dispatcher)
// ---------------------------------------------------------------------------

/**
 * Interpolate between two values of unknown type.
 * Supports numbers, colors (strings starting with # or rgb), and
 * coordinate pairs.
 */
export function interpolateValue(
  from: any,
  to: any,
  progress: number,
  easing: EasingType = 'linear',
): any {
  // Numbers
  if (typeof from === 'number' && typeof to === 'number') {
    return interpolate(from, to, progress, easing);
  }

  // Colors (strings)
  if (typeof from === 'string' && typeof to === 'string') {
    return interpolateColor(from, to, progress, easing);
  }

  // Coordinate pairs
  if (Array.isArray(from) && Array.isArray(to) && from.length === 2 && to.length === 2) {
    return interpolateCoordinate(
      from as [number, number],
      to as [number, number],
      progress,
      easing,
    );
  }

  // Non-interpolatable — snap at halfway
  return progress < 0.5 ? from : to;
}
