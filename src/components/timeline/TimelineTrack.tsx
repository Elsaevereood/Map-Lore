'use client';

import React, { useCallback, useRef, useMemo } from 'react';
import { Eye, EyeOff, Lock, Unlock, Camera } from 'lucide-react';
import { useMapStore, type MapElement } from '@/stores/useMapStore';
import { useTimelineStore as useTimeline, type Keyframe } from '@/stores/useTimelineStore';

/* ─────────────────────────────────────────────
 *  TimelineTrack — Individual track row within
 *  the timeline. Renders keyframe diamonds.
 * ───────────────────────────────────────────── */

interface TimelineTrackProps {
  element: MapElement;
  keyframes: Keyframe[];
  isSelected: boolean;
  onSelect: () => void;
  pixelsPerSecond: number;
  duration: number;
  index: number;
  isCamera?: boolean;
}

export default function TimelineTrack({
  element,
  keyframes: trackKeyframes,
  isSelected,
  onSelect,
  pixelsPerSecond,
  duration,
  index,
  isCamera = false,
}: TimelineTrackProps) {
  const updateElement = useMapStore((s) => s.updateElement);
  const {
    selectKeyframe,
    selectedKeyframeId,
    moveKeyframe,
    addKeyframe,
    generateKeyframeId,
    currentTime,
    setCurrentTime,
  } = useTimeline();

  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    keyframeId: string;
    startX: number;
    startTime: number;
  } | null>(null);

  /* ── Sorted keyframes ── */
  const sorted = useMemo(
    () => [...trackKeyframes].sort((a, b) => a.time - b.time),
    [trackKeyframes]
  );

  /* ── Toggle visibility ── */
  const handleToggleVisibility = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isCamera) return;
      updateElement(element.id, { visible: !element.visible });
    },
    [element.id, element.visible, updateElement, isCamera]
  );

  /* ── Toggle lock ── */
  const handleToggleLock = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isCamera) return;
      updateElement(element.id, { locked: !element.locked });
    },
    [element.id, element.locked, updateElement, isCamera]
  );

  /* ── Diamond click → select keyframe ── */
  const handleDiamondClick = useCallback(
    (e: React.MouseEvent, kfId: string) => {
      e.stopPropagation();
      selectKeyframe(kfId);
    },
    [selectKeyframe]
  );

  /* ── Diamond drag → move keyframe ── */
  const handleDiamondMouseDown = useCallback(
    (e: React.MouseEvent, kf: Keyframe) => {
      e.stopPropagation();
      e.preventDefault();
      selectKeyframe(kf.id);

      const startX = e.clientX;
      const startTime = kf.time;
      dragRef.current = { keyframeId: kf.id, startX, startTime };

      const onMove = (ev: MouseEvent) => {
        if (!dragRef.current) return;
        const dx = ev.clientX - dragRef.current.startX;
        const dt = dx / pixelsPerSecond;
        const newTime = Math.max(
          0,
          Math.min(dragRef.current.startTime + dt, duration)
        );
        moveKeyframe(dragRef.current.keyframeId, newTime);
      };

      const onUp = () => {
        dragRef.current = null;
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [pixelsPerSecond, duration, moveKeyframe, selectKeyframe]
  );

  /* ── Double-click → add keyframe ── */
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      if (element.locked) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const time = Math.max(0, Math.min(x / pixelsPerSecond, duration));

      const newKf: Keyframe = {
        id: generateKeyframeId(),
        elementId: element.id,
        time,
        properties: isCamera
          ? { lng: 0, lat: 0, zoom: 4, bearing: 0, pitch: 0 }
          : { opacity: 1, visible: true },
        easing: 'ease-in-out',
      };

      addKeyframe(newKf);
      setCurrentTime(time);
    },
    [
      element.id,
      element.locked,
      pixelsPerSecond,
      duration,
      generateKeyframeId,
      addKeyframe,
      isCamera,
      setCurrentTime,
    ]
  );

  /* ── Background color ── */
  const bgColor = isSelected
    ? 'rgba(194,101,42,0.08)'
    : index % 2 === 0
    ? 'rgba(255,255,255,0.015)'
    : 'rgba(255,255,255,0.035)';

  return (
    <div
      ref={trackRef}
      style={{
        ...styles.track,
        background: bgColor,
        borderLeft: isSelected ? '2px solid #c2652a' : '2px solid transparent',
      }}
      onClick={onSelect}
      onDoubleClick={handleDoubleClick}
    >
      {/* ── Colored bars between keyframes ── */}
      {sorted.length >= 2 &&
        sorted.slice(0, -1).map((kf, i) => {
          const next = sorted[i + 1];
          const left = kf.time * pixelsPerSecond;
          const width = (next.time - kf.time) * pixelsPerSecond;
          return (
            <div
              key={`bar_${kf.id}_${next.id}`}
              style={{
                position: 'absolute',
                left,
                top: 13,
                width,
                height: 10,
                background: isCamera
                  ? 'rgba(52,152,219,0.2)'
                  : 'rgba(194,101,42,0.15)',
                borderRadius: 2,
                pointerEvents: 'none',
              }}
            />
          );
        })}

      {/* ── Keyframe Diamonds ── */}
      {sorted.map((kf) => {
        const isKfSelected = kf.id === selectedKeyframeId;
        return (
          <div
            key={kf.id}
            title={`${kf.time.toFixed(1)}s`}
            style={{
              ...styles.diamond,
              left: kf.time * pixelsPerSecond - 6,
              background: isKfSelected ? '#e8a838' : '#c2652a',
              boxShadow: isKfSelected
                ? '0 0 8px rgba(232,168,56,0.6)'
                : '0 0 4px rgba(194,101,42,0.3)',
              transform: isKfSelected
                ? 'rotate(45deg) scale(1.2)'
                : 'rotate(45deg)',
            }}
            onClick={(e) => handleDiamondClick(e, kf.id)}
            onMouseDown={(e) => handleDiamondMouseDown(e, kf)}
          />
        );
      })}
    </div>
  );
}

/* ─── Styles ─── */

const styles: Record<string, React.CSSProperties> = {
  track: {
    position: 'relative',
    height: 36,
    borderBottom: '1px solid rgba(255,255,255,0.03)',
    cursor: 'pointer',
    transition: 'background 0.15s ease',
  },
  diamond: {
    position: 'absolute',
    top: 12,
    width: 11,
    height: 11,
    borderRadius: 2,
    cursor: 'grab',
    transition: 'transform 0.12s ease, box-shadow 0.12s ease',
    zIndex: 5,
  },
};
