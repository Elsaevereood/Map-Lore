/* ─────────────────────────────────────────────────────────────
   MapLore – Timeline Store  (Zustand)
   Playback, keyframes (element + camera), recording, zoom.
   ───────────────────────────────────────────────────────────── */

import { create } from 'zustand';
import type {
  Keyframe,
  CameraState,
  CameraKeyframe,
  EasingType,
} from '@/types/map.types';

/* ── Helpers ─────────────────────────────────────────────── */

const generateId = (): string =>
  `kf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

/* ── Store interface ─────────────────────────────────────── */

export interface TimelineStore {
  // Playback
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  isLooping: boolean;

  // Controls
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  play: () => void;
  pause: () => void;
  stop: () => void;
  toggleLoop: () => void;

  // Element keyframes
  keyframes: Keyframe[];
  addKeyframe: (keyframe: Omit<Keyframe, 'id'>) => void;
  removeKeyframe: (id: string) => void;
  updateKeyframe: (id: string, updates: Partial<Keyframe>) => void;
  moveKeyframe: (id: string, newTime: number) => void;
  generateKeyframeId: () => string;
  getKeyframesForElement: (elementId: string) => Keyframe[];
  getKeyframesAtTime: (time: number, tolerance?: number) => Keyframe[];

  // Camera keyframes
  cameraKeyframes: CameraKeyframe[];
  addCameraKeyframe: (time: number, state: CameraState, easing?: EasingType) => void;
  removeCameraKeyframe: (id: string) => void;
  updateCameraKeyframe: (id: string, updates: Partial<CameraKeyframe>) => void;

  // Timeline zoom (px per second)
  pixelsPerSecond: number;
  setPixelsPerSecond: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  scrollLeft: number;
  setScrollLeft: (scroll: number) => void;

  // Recording mode
  isRecording: boolean;
  toggleRecording: () => void;

  isCollapsed: boolean;
  toggleCollapse: () => void;

  selectedKeyframeId: string | null;
  selectKeyframe: (id: string | null) => void;

  // Internal: playback interval handle
  _playbackInterval: ReturnType<typeof setInterval> | null;
}

/* ── Constants ───────────────────────────────────────────── */

const DEFAULT_DURATION = 15; // seconds
const PLAYBACK_FPS = 30;
const KEYFRAME_TIME_TOLERANCE = 0.05; // seconds

/* ── Create store ────────────────────────────────────────── */

export const useTimeline = create<TimelineStore>((set, get) => ({
  // ── Playback state ────────────────────────────────────
  currentTime: 0,
  duration: DEFAULT_DURATION,
  isPlaying: false,
  isLooping: false,

  // ── Controls ──────────────────────────────────────────
  setCurrentTime: (time) =>
    set({ currentTime: Math.max(0, Math.min(time, get().duration)) }),

  setDuration: (duration) => {
    const clamped = Math.max(1, duration);
    set((state) => ({
      duration: clamped,
      currentTime: Math.min(state.currentTime, clamped),
    }));
  },

  play: () => {
    const state = get();
    if (state.isPlaying) return;

    // If at end, wrap to start
    if (state.currentTime >= state.duration) {
      set({ currentTime: 0 });
    }

    const interval = setInterval(() => {
      const s = get();
      const step = 1 / PLAYBACK_FPS;
      const nextTime = s.currentTime + step;

      if (nextTime >= s.duration) {
        if (s.isLooping) {
          set({ currentTime: 0 });
        } else {
          set({ currentTime: s.duration, isPlaying: false });
          if (s._playbackInterval) clearInterval(s._playbackInterval);
          set({ _playbackInterval: null });
        }
      } else {
        set({ currentTime: nextTime });
      }
    }, 1000 / PLAYBACK_FPS);

    set({ isPlaying: true, _playbackInterval: interval });
  },

  pause: () => {
    const state = get();
    if (state._playbackInterval) {
      clearInterval(state._playbackInterval);
    }
    set({ isPlaying: false, _playbackInterval: null });
  },

  stop: () => {
    const state = get();
    if (state._playbackInterval) {
      clearInterval(state._playbackInterval);
    }
    set({ isPlaying: false, currentTime: 0, _playbackInterval: null });
  },

  toggleLoop: () => set((s) => ({ isLooping: !s.isLooping })),

  // ── Element keyframes ─────────────────────────────────
  keyframes: [],

  addKeyframe: (keyframe) =>
    set((state) => ({
      keyframes: [
        ...state.keyframes,
        { ...keyframe, id: generateId() },
      ],
    })),

  removeKeyframe: (id) =>
    set((state) => ({
      keyframes: state.keyframes.filter((kf) => kf.id !== id),
    })),

  updateKeyframe: (id, updates) =>
    set((state) => ({
      keyframes: state.keyframes.map((kf) => (kf.id === id ? { ...kf, ...updates } : kf)),
    })),

  moveKeyframe: (id, newTime) =>
    set((state) => ({
      keyframes: state.keyframes.map((kf) => (kf.id === id ? { ...kf, time: Math.max(0, newTime) } : kf)),
    })),

  generateKeyframeId: () => Math.random().toString(36).substr(2, 9),

  getKeyframesForElement: (elementId) =>
    get().keyframes.filter((kf) => kf.elementId === elementId),

  getKeyframesAtTime: (time, tolerance = KEYFRAME_TIME_TOLERANCE) =>
    get().keyframes.filter((kf) => Math.abs(kf.time - time) <= tolerance),

  // ── Camera keyframes ──────────────────────────────────
  cameraKeyframes: [],

  addCameraKeyframe: (time, state, easing = 'ease-in-out') =>
    set((s) => ({
      cameraKeyframes: [
        ...s.cameraKeyframes,
        { id: Math.random().toString(36).substr(2, 9), time, state, easing },
      ].sort((a, b) => a.time - b.time), // keep sorted by time
    })),

  removeCameraKeyframe: (id) =>
    set((state) => ({
      cameraKeyframes: state.cameraKeyframes.filter((ck) => ck.id !== id),
    })),

  updateCameraKeyframe: (id, updates) =>
    set((state) => ({
      cameraKeyframes: state.cameraKeyframes
        .map((ck) => (ck.id === id ? { ...ck, ...updates } : ck))
        .sort((a, b) => a.time - b.time),
    })),

  // ── Timeline zoom ─────────────────────────────────────
  pixelsPerSecond: 100,
  setPixelsPerSecond: (zoom) => set({ pixelsPerSecond: Math.max(10, Math.min(200, zoom)) }),
  zoomIn: () => set((s) => ({ pixelsPerSecond: Math.min(200, s.pixelsPerSecond + 10) })),
  zoomOut: () => set((s) => ({ pixelsPerSecond: Math.max(10, s.pixelsPerSecond - 10) })),
  scrollLeft: 0,
  setScrollLeft: (scroll) => set({ scrollLeft: Math.max(0, scroll) }),

  // ── Recording ─────────────────────────────────────────
  isRecording: false,
  toggleRecording: () => set((s) => ({ isRecording: !s.isRecording })),

  isCollapsed: false,
  toggleCollapse: () => set((s) => ({ isCollapsed: !s.isCollapsed })),

  selectedKeyframeId: null,
  selectKeyframe: (id) => set({ selectedKeyframeId: id }),

  // ── Internal ──────────────────────────────────────────
  _playbackInterval: null,
}));
