'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useTimelineStore, type Keyframe } from '@/stores/useTimelineStore';
import { useMapStore } from '@/stores/useMapStore';

/* ─────────────────────────────────────────────
 *  KeyframeEngine — Animation playback engine.
 *  Runs a rAF loop, interpolates properties,
 *  and applies values to elements + camera.
 *  Renders nothing (pure logic component).
 * ───────────────────────────────────────────── */

/* ── Easing Functions ── */

function applyEasing(t: number, easing: string): number {
  switch (easing) {
    case 'ease-in':
      return t * t;
    case 'ease-out':
      return 1 - (1 - t) * (1 - t);
    case 'ease-in-out':
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    case 'spring': {
      const w = 8;
      const d = 0.4;
      return (
        1 -
        Math.exp(-d * w * t) *
          Math.cos(w * Math.sqrt(1 - d * d) * t)
      );
    }
    case 'linear':
    default:
      return t;
  }
}

/* ── Color Interpolation ── */

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full =
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`;
}

function interpolateColor(
  from: string,
  to: string,
  t: number
): string {
  const [r1, g1, b1] = hexToRgb(from);
  const [r2, g2, b2] = hexToRgb(to);
  return rgbToHex(
    r1 + (r2 - r1) * t,
    g1 + (g2 - g1) * t,
    b1 + (b2 - b1) * t
  );
}

/* ── Interpolate Value ── */

function interpolateValue(
  from: number | string | boolean,
  to: number | string | boolean,
  t: number,
  easing: string
): number | string | boolean {
  const eased = applyEasing(t, easing);

  // Booleans snap
  if (typeof from === 'boolean' || typeof to === 'boolean') {
    return t < 0.5 ? from : to;
  }

  // Colors
  if (
    typeof from === 'string' &&
    typeof to === 'string' &&
    from.startsWith('#') &&
    to.startsWith('#')
  ) {
    return interpolateColor(from, to, eased);
  }

  // Strings (non-color) → snap
  if (typeof from === 'string' || typeof to === 'string') {
    return t < 0.5 ? from : to;
  }

  // Numbers → lerp
  return from + (to - from) * eased;
}

/* ── Component ── */

export default function KeyframeEngine() {
  const rafRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);

  const {
    isPlaying,
    isLooping,
    currentTime,
    duration,
    keyframes,
    setCurrentTime,
    pause,
  } = useTimelineStore();

  const { elements, updateElement, mapInstance } = useMapStore();

  /* ── Find surrounding keyframes for an element ── */
  const findSurroundingKeyframes = useCallback(
    (elementId: string, time: number): [Keyframe | null, Keyframe | null] => {
      const elKeyframes = keyframes
        .filter((kf) => kf.elementId === elementId)
        .sort((a, b) => a.time - b.time);

      if (elKeyframes.length === 0) return [null, null];

      let before: Keyframe | null = null;
      let after: Keyframe | null = null;

      for (const kf of elKeyframes) {
        if (kf.time <= time) {
          before = kf;
        }
        if (kf.time > time && !after) {
          after = kf;
        }
      }

      return [before, after];
    },
    [keyframes]
  );

  /* ── Interpolate & apply properties ── */
  const applyInterpolation = useCallback(
    (time: number) => {
      // --- Element keyframes ---
      const elementIds = new Set(
        keyframes
          .filter((kf) => kf.elementId !== '__camera__')
          .map((kf) => kf.elementId)
      );

      for (const elId of elementIds) {
        const [before, after] = findSurroundingKeyframes(elId, time);

        if (!before && !after) continue;

        // Only before → use its values
        if (before && !after) {
          const patch: Record<string, unknown> = {};
          for (const [key, value] of Object.entries(before.properties)) {
            patch[key] = value;
          }
          updateElement(elId, patch as Partial<typeof elements[0]>);
          continue;
        }

        // Only after → use its values
        if (!before && after) {
          const patch: Record<string, unknown> = {};
          for (const [key, value] of Object.entries(after.properties)) {
            patch[key] = value;
          }
          updateElement(elId, patch as Partial<typeof elements[0]>);
          continue;
        }

        // Both → interpolate
        if (before && after) {
          const segmentDuration = after.time - before.time;
          const t =
            segmentDuration > 0
              ? (time - before.time) / segmentDuration
              : 0;
          const easing = after.easing || 'linear';

          const patch: Record<string, unknown> = {};
          const allKeys = new Set([
            ...Object.keys(before.properties),
            ...Object.keys(after.properties),
          ]);

          for (const key of allKeys) {
            const fromVal = before.properties[key];
            const toVal = after.properties[key];

            if (fromVal !== undefined && toVal !== undefined) {
              patch[key] = interpolateValue(fromVal, toVal, t, easing);
            } else if (fromVal !== undefined) {
              patch[key] = fromVal;
            } else if (toVal !== undefined) {
              patch[key] = toVal;
            }
          }

          updateElement(elId, patch as Partial<typeof elements[0]>);
        }
      }

      // --- Camera keyframes ---
      const [camBefore, camAfter] = findSurroundingKeyframes(
        '__camera__',
        time
      );

      if (mapInstance && (camBefore || camAfter)) {
        let cameraProps: Record<string, number> = {};

        if (camBefore && !camAfter) {
          cameraProps = camBefore.properties as Record<string, number>;
        } else if (!camBefore && camAfter) {
          cameraProps = camAfter.properties as Record<string, number>;
        } else if (camBefore && camAfter) {
          const segDuration = camAfter.time - camBefore.time;
          const t =
            segDuration > 0
              ? (time - camBefore.time) / segDuration
              : 0;
          const eased = applyEasing(t, camAfter.easing || 'linear');

          const bProps = camBefore.properties as Record<string, number>;
          const aProps = camAfter.properties as Record<string, number>;

          cameraProps = {
            lng: bProps.lng + (aProps.lng - bProps.lng) * eased,
            lat: bProps.lat + (aProps.lat - bProps.lat) * eased,
            zoom: bProps.zoom + (aProps.zoom - bProps.zoom) * eased,
            bearing:
              bProps.bearing +
              (aProps.bearing - bProps.bearing) * eased,
            pitch:
              bProps.pitch + (aProps.pitch - bProps.pitch) * eased,
          };
        }

        if (cameraProps.lng !== undefined) {
          mapInstance.jumpTo({
            center: [cameraProps.lng, cameraProps.lat],
            zoom: cameraProps.zoom,
            bearing: cameraProps.bearing,
            pitch: cameraProps.pitch,
          });
        }
      }
    },
    [keyframes, findSurroundingKeyframes, updateElement, mapInstance, elements]
  );

  /* ── Animation Loop ── */
  const tick = useCallback(
    (timestamp: number) => {
      if (lastTimestampRef.current === null) {
        lastTimestampRef.current = timestamp;
      }

      const delta = (timestamp - lastTimestampRef.current) / 1000;
      lastTimestampRef.current = timestamp;

      const newTime = currentTime + delta;

      if (newTime >= duration) {
        if (isLooping) {
          setCurrentTime(0);
          lastTimestampRef.current = null;
        } else {
          setCurrentTime(duration);
          pause();
          lastTimestampRef.current = null;
          return;
        }
      } else {
        setCurrentTime(newTime);
      }

      applyInterpolation(
        useTimelineStore.getState().currentTime
      );

      rafRef.current = requestAnimationFrame(tick);
    },
    [currentTime, duration, isLooping, setCurrentTime, pause, applyInterpolation]
  );

  /* ── Start / Stop Loop ── */
  useEffect(() => {
    if (isPlaying) {
      lastTimestampRef.current = null;
      rafRef.current = requestAnimationFrame(tick);
    } else {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    }

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, tick]);

  /* Render nothing */
  return null;
}
