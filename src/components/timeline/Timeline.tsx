'use client';

import React, { useCallback, useRef, useMemo, useEffect } from 'react';
import {
  Play,
  Pause,
  Square,
  Repeat,
  Circle,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  Clock,
  Camera,
} from 'lucide-react';
import { useMapStore } from '@/stores/useMapStore';
import { useTimelineStore } from '@/stores/useTimelineStore';
import TimelineTrack from './TimelineTrack';
import KeyframeEngine from './KeyframeEngine';

/* ─────────────────────────────────────────────
 *  Timeline — Core timeline editor component.
 *  200px tall, sits at the bottom of the editor.
 * ───────────────────────────────────────────── */

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${secs.toFixed(1).padStart(4, '0')}`;
}

export default function Timeline() {
  /* ── Store Bindings ── */
  const elements = useMapStore((s) => s.elements);
  const {
    isPlaying,
    isRecording,
    isLooping,
    currentTime,
    duration,
    pixelsPerSecond,
    scrollLeft,
    isCollapsed,
    play,
    pause,
    stop,
    toggleLoop,
    toggleRecording,
    setCurrentTime,
    setDuration,
    zoomIn,
    zoomOut,
    setScrollLeft,
    keyframes,
    selectKeyframe,
    selectedKeyframeId,
    toggleCollapse,
  } = useTimelineStore();

  /* ── Refs ── */
  const rulerRef = useRef<HTMLDivElement>(null);
  const tracksScrollRef = useRef<HTMLDivElement>(null);
  const isDraggingPlayhead = useRef(false);

  /* ── Time ruler marks ── */
  const rulerMarks = useMemo(() => {
    const marks: { time: number; label: string; major: boolean }[] = [];
    // Determine tick interval based on zoom
    let interval = 1;
    if (pixelsPerSecond < 30) interval = 5;
    else if (pixelsPerSecond < 60) interval = 2;
    else if (pixelsPerSecond > 200) interval = 0.5;

    for (let t = 0; t <= duration; t += interval) {
      const rounded = Math.round(t * 10) / 10;
      marks.push({
        time: rounded,
        label: `${rounded}s`,
        major: rounded % 1 === 0,
      });
    }
    return marks;
  }, [duration, pixelsPerSecond]);

  /* ── Playhead drag ── */
  const handleRulerMouseDown = useCallback(
    (e: React.MouseEvent) => {
      isDraggingPlayhead.current = true;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left + scrollLeft;
      const t = Math.max(0, Math.min(x / pixelsPerSecond, duration));
      setCurrentTime(t);

      const onMove = (ev: MouseEvent) => {
        if (!isDraggingPlayhead.current) return;
        const mx = ev.clientX - rect.left + scrollLeft;
        const mt = Math.max(0, Math.min(mx / pixelsPerSecond, duration));
        setCurrentTime(mt);
      };

      const onUp = () => {
        isDraggingPlayhead.current = false;
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [pixelsPerSecond, scrollLeft, duration, setCurrentTime]
  );

  /* ── Sync horizontal scroll across ruler + tracks ── */
  const handleTracksScroll = useCallback(() => {
    if (tracksScrollRef.current) {
      setScrollLeft(tracksScrollRef.current.scrollLeft);
    }
  }, [setScrollLeft]);

  /* Sync ruler scroll with tracks */
  useEffect(() => {
    if (rulerRef.current) {
      rulerRef.current.scrollLeft = scrollLeft;
    }
  }, [scrollLeft]);

  /* ── Duration input ── */
  const handleDurationChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = parseFloat(e.target.value);
      if (!isNaN(v) && v > 0) setDuration(v);
    },
    [setDuration]
  );

  /* ── Track width ── */
  const totalWidth = duration * pixelsPerSecond;

  /* ── Camera keyframes ── */
  const cameraKeyframes = useMemo(
    () => keyframes.filter((kf) => kf.elementId === '__camera__'),
    [keyframes]
  );

  /* ── Collapse guard ── */
  if (isCollapsed) {
    return (
      <>
        <KeyframeEngine />
        <div style={styles.collapsedBar}>
          <button
            onClick={toggleCollapse}
            style={styles.collapseBtn}
            title="Expand Timeline"
          >
            <ChevronUp size={16} />
            <span style={styles.collapsedLabel}>Timeline</span>
          </button>
          <div style={styles.miniControls}>
            <button
              onClick={isPlaying ? pause : play}
              style={styles.controlBtn}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <span style={styles.miniTime}>
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Keyframe playback engine (renders nothing) */}
      <KeyframeEngine />

      <div style={styles.container}>
        {/* ──── Control Bar ──── */}
        <div style={styles.controlBar}>
          <div style={styles.controlGroup}>
            {/* Play / Pause */}
            <button
              onClick={isPlaying ? pause : play}
              style={{
                ...styles.controlBtn,
                ...(isPlaying ? styles.controlBtnActive : {}),
              }}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            </button>

            {/* Stop */}
            <button onClick={stop} style={styles.controlBtn} title="Stop">
              <Square size={14} />
            </button>

            {/* Loop */}
            <button
              onClick={toggleLoop}
              style={{
                ...styles.controlBtn,
                ...(isLooping ? styles.controlBtnActive : {}),
              }}
              title="Toggle Loop"
            >
              <Repeat size={14} />
            </button>
          </div>

          {/* Time display */}
          <div style={styles.timeDisplay}>
            <Clock size={13} style={{ opacity: 0.5 }} />
            <span style={styles.timeText}>
              {formatTime(currentTime)}
            </span>
            <span style={styles.timeSeparator}>/</span>
            <span style={styles.timeTextDim}>{formatTime(duration)}</span>
          </div>

          {/* Duration input */}
          <div style={styles.durationGroup}>
            <label style={styles.durationLabel}>Duration:</label>
            <input
              type="number"
              value={duration}
              onChange={handleDurationChange}
              style={styles.durationInput}
              min={1}
              max={300}
              step={1}
            />
            <span style={styles.durationUnit}>s</span>
          </div>

          {/* Record */}
          <button
            onClick={toggleRecording}
            style={{
              ...styles.controlBtn,
              ...(isRecording ? styles.recordBtnActive : {}),
            }}
            title="Record"
          >
            <Circle
              size={14}
              fill={isRecording ? '#e74c3c' : 'none'}
              style={isRecording ? { animation: 'maplore-pulse 1s infinite' } : {}}
            />
          </button>

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* Zoom controls */}
          <div style={styles.controlGroup}>
            <button onClick={zoomOut} style={styles.controlBtn} title="Zoom Out">
              <Minus size={14} />
            </button>
            <span style={styles.zoomLabel}>
              {Math.round(pixelsPerSecond)}px/s
            </span>
            <button onClick={zoomIn} style={styles.controlBtn} title="Zoom In">
              <Plus size={14} />
            </button>
          </div>

          {/* Collapse */}
          <button
            onClick={toggleCollapse}
            style={styles.controlBtn}
            title="Collapse Timeline"
          >
            <ChevronDown size={16} />
          </button>
        </div>

        {/* ──── Timeline Body ──── */}
        <div style={styles.body}>
          {/* ── Track Labels (left panel) ── */}
          <div style={styles.trackLabelsPanel}>
            {/* Ruler corner */}
            <div style={styles.rulerCorner} />

            {/* Element tracks */}
            {elements.map((el, i) => (
              <div
                key={el.id}
                style={{
                  ...styles.trackLabel,
                  backgroundColor:
                    i % 2 === 0
                      ? 'rgba(255,255,255,0.02)'
                      : 'rgba(255,255,255,0.04)',
                }}
              >
                <span style={styles.trackIcon}>
                  {el.type === 'highlight'
                    ? '🔶'
                    : el.type === 'label'
                    ? '📝'
                    : el.type === 'arrow'
                    ? '➡️'
                    : el.type === 'polygon'
                    ? '⬡'
                    : el.type === 'icon'
                    ? '📍'
                    : '✦'}
                </span>
                <span style={styles.trackName}>{el.name}</span>
              </div>
            ))}

            {/* Camera track */}
            <div
              style={{
                ...styles.trackLabel,
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderTop: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <Camera size={13} style={{ opacity: 0.6 }} />
              <span style={styles.trackName}>Camera</span>
            </div>
          </div>

          {/* ── Scrollable Timeline Area (right) ── */}
          <div
            style={styles.scrollArea}
            ref={tracksScrollRef}
            onScroll={handleTracksScroll}
          >
            {/* Time Ruler */}
            <div
              ref={rulerRef}
              style={{ ...styles.ruler, width: totalWidth }}
              onMouseDown={handleRulerMouseDown}
            >
              {rulerMarks.map((m) => (
                <div
                  key={m.time}
                  style={{
                    ...styles.rulerMark,
                    left: m.time * pixelsPerSecond,
                    height: m.major ? 14 : 8,
                  }}
                >
                  {m.major && (
                    <span style={styles.rulerMarkLabel}>{m.label}</span>
                  )}
                </div>
              ))}

              {/* Playhead on ruler */}
              <div
                style={{
                  ...styles.playheadMarker,
                  left: currentTime * pixelsPerSecond - 5,
                }}
              />
            </div>

            {/* Track Rows */}
            <div style={{ width: totalWidth, position: 'relative' }}>
              {elements.map((el, i) => (
                <TimelineTrack
                  key={el.id}
                  element={el}
                  keyframes={keyframes.filter((kf) => kf.elementId === el.id)}
                  isSelected={
                    useMapStore.getState().selectedElementIds.includes(el.id)
                  }
                  onSelect={() =>
                    useMapStore.getState().selectElement(el.id)
                  }
                  pixelsPerSecond={pixelsPerSecond}
                  duration={duration}
                  index={i}
                />
              ))}

              {/* Camera track */}
              <TimelineTrack
                element={
                  {
                    id: '__camera__',
                    name: 'Camera',
                  } as any
                }
                keyframes={cameraKeyframes}
                isSelected={false}
                onSelect={() => {}}
                pixelsPerSecond={pixelsPerSecond}
                duration={duration}
                index={elements.length}
                isCamera
              />

              {/* ── Playhead Line ── */}
              <div
                style={{
                  ...styles.playheadLine,
                  left: currentTime * pixelsPerSecond,
                  height: (elements.length + 1) * 36,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Pulse animation keyframes */}
      <style>{`
        @keyframes maplore-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </>
  );
}

/* ─────────────────────────────────────────────
 *  Inline Styles (CSS-in-JS object)
 * ───────────────────────────────────────────── */

const styles: Record<string, React.CSSProperties> = {
  /* Container */
  container: {
    width: '100%',
    height: 200,
    background: '#141416',
    borderTop: '1px solid rgba(255,255,255,0.08)',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: "'Inter', sans-serif",
    userSelect: 'none',
    overflow: 'hidden',
  },

  /* ── Control Bar ── */
  controlBar: {
    height: 40,
    minHeight: 40,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '0 12px',
    background: '#1a1a1e',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  controlGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  controlBtn: {
    width: 30,
    height: 28,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 6,
    color: '#ccc',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    fontSize: 12,
  },
  controlBtnActive: {
    background: 'rgba(194,101,42,0.25)',
    borderColor: '#c2652a',
    color: '#c2652a',
  },
  recordBtnActive: {
    background: 'rgba(231,76,60,0.2)',
    borderColor: '#e74c3c',
    color: '#e74c3c',
  },

  /* ── Time Display ── */
  timeDisplay: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '4px 10px',
    background: 'rgba(0,0,0,0.3)',
    borderRadius: 6,
    border: '1px solid rgba(255,255,255,0.06)',
  },
  timeText: {
    fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
    fontSize: 13,
    color: '#e8e8e8',
    fontWeight: 600,
    letterSpacing: '0.5px',
  },
  timeSeparator: {
    color: 'rgba(255,255,255,0.25)',
    fontSize: 12,
  },
  timeTextDim: {
    fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
    fontSize: 12,
    color: 'rgba(255,255,255,0.35)',
  },

  /* ── Duration ── */
  durationGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  durationLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    whiteSpace: 'nowrap',
  },
  durationInput: {
    width: 44,
    height: 24,
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 4,
    color: '#ccc',
    fontSize: 12,
    textAlign: 'center' as const,
    fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
    outline: 'none',
  },
  durationUnit: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.3)',
  },

  /* ── Zoom ── */
  zoomLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.35)',
    minWidth: 52,
    textAlign: 'center' as const,
    fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
  },

  /* ── Body ── */
  body: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },

  /* ── Track Labels Panel ── */
  trackLabelsPanel: {
    width: 150,
    minWidth: 150,
    borderRight: '1px solid rgba(255,255,255,0.06)',
    overflowY: 'auto',
    overflowX: 'hidden',
    background: '#161618',
  },
  rulerCorner: {
    height: 28,
    background: '#1a1a1e',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  trackLabel: {
    height: 36,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '0 10px',
    borderBottom: '1px solid rgba(255,255,255,0.03)',
    cursor: 'pointer',
    transition: 'background 0.15s ease',
  },
  trackIcon: {
    fontSize: 12,
    width: 18,
    textAlign: 'center' as const,
  },
  trackName: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.65)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
    flex: 1,
  },

  /* ── Scroll Area ── */
  scrollArea: {
    flex: 1,
    overflowX: 'auto',
    overflowY: 'auto',
    position: 'relative' as const,
  },

  /* ── Ruler ── */
  ruler: {
    height: 28,
    position: 'relative' as const,
    background: '#1a1a1e',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    cursor: 'pointer',
  },
  rulerMark: {
    position: 'absolute' as const,
    bottom: 0,
    width: 1,
    background: 'rgba(255,255,255,0.15)',
  },
  rulerMarkLabel: {
    position: 'absolute' as const,
    top: -16,
    left: 3,
    fontSize: 9,
    color: 'rgba(255,255,255,0.35)',
    whiteSpace: 'nowrap' as const,
    fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
  },

  /* ── Playhead ── */
  playheadMarker: {
    position: 'absolute' as const,
    top: 2,
    width: 10,
    height: 10,
    background: '#e74c3c',
    clipPath: 'polygon(50% 100%, 0% 0%, 100% 0%)',
    zIndex: 10,
    pointerEvents: 'none' as const,
  },
  playheadLine: {
    position: 'absolute' as const,
    top: 0,
    width: 1.5,
    background: '#e74c3c',
    zIndex: 10,
    pointerEvents: 'none' as const,
    boxShadow: '0 0 6px rgba(231,76,60,0.5)',
  },

  /* ── Collapsed ── */
  collapsedBar: {
    height: 32,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 12px',
    background: '#141416',
    borderTop: '1px solid rgba(255,255,255,0.08)',
    fontFamily: "'Inter', sans-serif",
  },
  collapseBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    background: 'none',
    border: 'none',
    color: 'rgba(255,255,255,0.5)',
    cursor: 'pointer',
    fontSize: 12,
    padding: 0,
  },
  collapsedLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
  },
  miniControls: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  miniTime: {
    fontFamily: "'JetBrains Mono', 'SF Mono', monospace",
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
  },
};
