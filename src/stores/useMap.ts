/* ─────────────────────────────────────────────────────────────
   MapLore – Map Store  (Zustand)
   Central state for the map canvas: elements, camera,
   highlights, selections, tool state, undo/redo.
   ───────────────────────────────────────────────────────────── */

import { create } from 'zustand';
import type {
  AnyMapElement,
  ToolType,
  CameraState,
} from '@/types/map.types';

/* ── Helpers ─────────────────────────────────────────────── */

const generateId = (): string =>
  `el_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

const MAX_HISTORY = 50;

/* ── Store interface ─────────────────────────────────────── */

export interface MapStore {
  // Map instance (maplibregl.Map – typed as `any` to avoid heavy type dep)
  mapInstance: any | null;
  setMapInstance: (map: any) => void;

  // Active tool
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;

  // Template
  selectedTemplate: string | null;
  setSelectedTemplate: (id: string) => void;

  // Region
  selectedRegion: string | null;
  setSelectedRegion: (id: string | null) => void;

  selectedColor: string;
  setSelectedColor: (color: string) => void;

  // Elements
  elements: AnyMapElement[];
  addElement: (element: AnyMapElement) => void;
  updateElement: (id: string, updates: Partial<AnyMapElement>) => void;
  removeElement: (id: string) => void;
  generateId: (prefix?: string) => string;

  markers: Record<string, any>;
  registerMarker: (id: string, marker: any) => void;
  unregisterMarker: (id: string) => void;

  // Selection
  selectedElementIds: string[];
  selectElement: (id: string, multi?: boolean) => void;
  deselectAll: () => void;

  // Camera
  camera: CameraState;
  setCamera: (state: Partial<CameraState>) => void;

  highlightedCountries: Record<string, { color: string; opacity: number; borderColor?: string; borderWidth?: number; borderStyle?: string }>;
  highlightCountry: (countryCode: string, color: string, opacity?: number) => void;
  unhighlightCountry: (countryCode: string) => void;
  clearHighlights: () => void;

  // Hover
  hoveredCountry: string | null;
  setHoveredCountry: (code: string | null) => void;

  // UI panels
  showPropertyPanel: boolean;
  showTimeline: boolean;
  showAIPanel: boolean;
  togglePropertyPanel: () => void;
  toggleTimeline: () => void;
  toggleAIPanel: () => void;

  // Editor phase
  editorPhase: 'template-select' | 'editing';
  setEditorPhase: (phase: 'template-select' | 'editing') => void;

  // Undo / Redo
  history: AnyMapElement[][];
  historyIndex: number;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
}

/* ── Default camera ──────────────────────────────────────── */

const DEFAULT_CAMERA: CameraState = {
  center: [20, 20],
  zoom: 2.5,
  bearing: 0,
  pitch: 0,
};

/* ── Create store ────────────────────────────────────────── */

export const useMap = create<MapStore>((set, get) => ({
  // ── Map instance ───────────────────────────────────────
  mapInstance: null,
  setMapInstance: (map) => set({ mapInstance: map }),

  // ── Active tool ────────────────────────────────────────
  activeTool: 'select',
  setActiveTool: (tool) => set({ activeTool: tool }),

  // ── Template ───────────────────────────────────────────
  selectedTemplate: null,
  setSelectedTemplate: (id) => set({ selectedTemplate: id }),

  // ── Region ─────────────────────────────────────────────
  selectedRegion: null,
  setSelectedRegion: (id) => set({ selectedRegion: id }),

  selectedColor: '#c2652a',
  setSelectedColor: (color) => set({ selectedColor: color }),

  // ── Elements ───────────────────────────────────────────
  elements: [],

  addElement: (element) => {
    const state = get();
    state.pushHistory();
    const el = { ...element, id: element.id || generateId() };
    set({ elements: [...state.elements, el] });
  },

  updateElement: (id, updates) => {
    const state = get();
    state.pushHistory();
    set({
      elements: state.elements.map((el) =>
        el.id === id ? ({ ...el, ...updates } as AnyMapElement) : el,
      ),
    });
  },

  removeElement: (id) => {
    const state = get();
    state.pushHistory();
    set({
      elements: state.elements.filter((el) => el.id !== id),
      selectedElementIds: state.selectedElementIds.filter((eid) => eid !== id),
    });
  },

  generateId: (prefix?: string) => `${prefix ? prefix + '-' : ''}${Math.random().toString(36).substr(2, 9)}`,

  markers: {},
  registerMarker: (id, marker) => set((state) => ({ markers: { ...state.markers, [id]: marker } })),
  unregisterMarker: (id) =>
    set((state) => {
      const newMarkers = { ...state.markers };
      delete newMarkers[id];
      return { markers: newMarkers };
    }),

  // ── Selection ──────────────────────────────────────────
  selectedElementIds: [],

  selectElement: (id, multi = false) =>
    set((state) => {
      if (multi) {
        const already = state.selectedElementIds.includes(id);
        return {
          selectedElementIds: already
            ? state.selectedElementIds.filter((eid) => eid !== id)
            : [...state.selectedElementIds, id],
        };
      }
      return { selectedElementIds: [id] };
    }),

  deselectAll: () => set({ selectedElementIds: [] }),

  // ── Camera ─────────────────────────────────────────────
  camera: { ...DEFAULT_CAMERA },
  setCamera: (partial) =>
    set((state) => ({ camera: { ...state.camera, ...partial } })),

  // ── Highlights ─────────────────────────────────────────
  highlightedCountries: {},

  highlightCountry: (countryCode, color, opacity = 0.6) =>
    set((state) => ({
      highlightedCountries: {
        ...state.highlightedCountries,
        [countryCode]: { color, opacity },
      },
    })),

  unhighlightCountry: (countryCode) =>
    set((state) => {
      const next = { ...state.highlightedCountries };
      delete next[countryCode];
      return { highlightedCountries: next };
    }),

  clearHighlights: () => set({ highlightedCountries: {} }),

  // ── Hover ──────────────────────────────────────────────
  hoveredCountry: null,
  setHoveredCountry: (code) => set({ hoveredCountry: code }),

  // ── UI panels ──────────────────────────────────────────
  showPropertyPanel: true,
  showTimeline: true,
  showAIPanel: false,
  togglePropertyPanel: () =>
    set((s) => ({ showPropertyPanel: !s.showPropertyPanel })),
  toggleTimeline: () => set((s) => ({ showTimeline: !s.showTimeline })),
  toggleAIPanel: () => set((s) => ({ showAIPanel: !s.showAIPanel })),

  // ── Editor phase ───────────────────────────────────────
  editorPhase: 'template-select',
  setEditorPhase: (phase) => set({ editorPhase: phase }),

  // ── Undo / Redo ────────────────────────────────────────
  history: [],
  historyIndex: -1,

  pushHistory: () =>
    set((state) => {
      // Trim future states if we branched off
      const trimmed = state.history.slice(0, state.historyIndex + 1);
      const next = [...trimmed, [...state.elements]];
      // Cap the history stack
      if (next.length > MAX_HISTORY) next.shift();
      return {
        history: next,
        historyIndex: Math.min(next.length - 1, MAX_HISTORY - 1),
      };
    }),

  undo: () =>
    set((state) => {
      if (state.historyIndex < 0) return state;
      const elements = state.history[state.historyIndex];
      return {
        elements: elements ? [...elements] : state.elements,
        historyIndex: state.historyIndex - 1,
      };
    }),

  redo: () =>
    set((state) => {
      if (state.historyIndex >= state.history.length - 1) return state;
      const nextIndex = state.historyIndex + 1;
      const elements = state.history[nextIndex];
      return {
        elements: elements ? [...elements] : state.elements,
        historyIndex: nextIndex,
      };
    }),
}));
