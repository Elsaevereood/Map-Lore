/* ─────────────────────────────────────────────────────────────
   MapLore – Project Store  (Zustand + localStorage)
   CRUD for projects, persistence, export settings.
   ───────────────────────────────────────────────────────────── */

import { create } from 'zustand';
import type {
  Project,
  ExportSettings,
  CameraState,
  AnyMapElement,
  Keyframe,
  CameraKeyframe,
} from '@/types/map.types';

/* ── Constants ───────────────────────────────────────────── */

const STORAGE_KEY = 'maplore_projects';
const CURRENT_PROJECT_KEY = 'maplore_current_project';

/* ── Helpers ─────────────────────────────────────────────── */

const generateId = (): string =>
  `prj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

const isBrowser = typeof window !== 'undefined';

/** Safely read JSON from localStorage */
function readStorage<T>(key: string, fallback: T): T {
  if (!isBrowser) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Safely write JSON to localStorage */
function writeStorage<T>(key: string, value: T): void {
  if (!isBrowser) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`[MapLore] Failed to write to localStorage key "${key}":`, err);
  }
}

/* ── Default export settings ─────────────────────────────── */

const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  format: 'mp4',
  aspectRatio: '16:9',
  resolution: '1080p',
  fps: 30,
  watermark: false,
};

const DEFAULT_CAMERA: CameraState = {
  center: [20, 20],
  zoom: 2.5,
  bearing: 0,
  pitch: 0,
};

/* ── Store interface ─────────────────────────────────────── */

export interface ProjectStore {
  currentProject: Project | null;
  projects: Project[];

  createProject: (name: string, templateId: string, regionId: string) => Project;
  saveProject: () => void;
  loadProject: (id: string) => void;
  deleteProject: (id: string) => void;
  duplicateProject: (id: string) => void;
  loadAllProjects: () => void;

  /** Merge partial updates into export settings */
  exportSettings: ExportSettings;
  setExportSettings: (settings: Partial<ExportSettings>) => void;

  /**
   * Hydrate project state from external stores.
   * Call this before saveProject() to sync map + timeline data.
   */
  syncFromStores: (data: {
    elements: AnyMapElement[];
    keyframes: Keyframe[];
    cameraKeyframes: CameraKeyframe[];
    camera: CameraState;
    duration: number;
  }) => void;
}

/* ── Create store ────────────────────────────────────────── */

export const useProject = create<ProjectStore>((set, get) => ({
  currentProject: null,
  projects: [],

  /* ── Create ─────────────────────────────────────────── */
  createProject: (name, templateId, regionId) => {
    const now = Date.now();
    const project: Project = {
      id: generateId(),
      name,
      templateId,
      regionId,
      elements: [],
      keyframes: [],
      cameraKeyframes: [],
      duration: 15,
      createdAt: now,
      updatedAt: now,
    };

    set((state) => {
      const projects = [...state.projects, project];
      writeStorage(STORAGE_KEY, projects);
      writeStorage(CURRENT_PROJECT_KEY, project.id);
      return { projects, currentProject: project };
    });

    return project;
  },

  /* ── Save ───────────────────────────────────────────── */
  saveProject: () => {
    const state = get();
    if (!state.currentProject) return;

    const updated: Project = {
      ...state.currentProject,
      updatedAt: Date.now(),
    };

    const projects = state.projects.map((p) =>
      p.id === updated.id ? updated : p,
    );

    writeStorage(STORAGE_KEY, projects);
    writeStorage(CURRENT_PROJECT_KEY, updated.id);
    set({ currentProject: updated, projects });
  },

  /* ── Load ───────────────────────────────────────────── */
  loadProject: (id) => {
    const state = get();
    const project = state.projects.find((p) => p.id === id) ?? null;
    if (project) {
      writeStorage(CURRENT_PROJECT_KEY, project.id);
      set({ currentProject: project });
    }
  },

  /* ── Delete ─────────────────────────────────────────── */
  deleteProject: (id) => {
    set((state) => {
      const projects = state.projects.filter((p) => p.id !== id);
      writeStorage(STORAGE_KEY, projects);

      const currentCleared =
        state.currentProject?.id === id ? null : state.currentProject;
      if (!currentCleared) {
        localStorage.removeItem(CURRENT_PROJECT_KEY);
      }
      return { projects, currentProject: currentCleared };
    });
  },

  /* ── Duplicate ──────────────────────────────────────── */
  duplicateProject: (id) => {
    const state = get();
    const source = state.projects.find((p) => p.id === id);
    if (!source) return;

    const now = Date.now();
    const clone: Project = {
      ...JSON.parse(JSON.stringify(source)), // deep copy
      id: generateId(),
      name: `${source.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };

    set((prev) => {
      const projects = [...prev.projects, clone];
      writeStorage(STORAGE_KEY, projects);
      return { projects };
    });
  },

  /* ── Load all from storage ──────────────────────────── */
  loadAllProjects: () => {
    const projects = readStorage<Project[]>(STORAGE_KEY, []);
    const currentId = readStorage<string | null>(CURRENT_PROJECT_KEY, null);
    const currentProject = currentId
      ? projects.find((p) => p.id === currentId) ?? null
      : null;

    set({ projects, currentProject });
  },

  /* ── Export settings ────────────────────────────────── */
  exportSettings: { ...DEFAULT_EXPORT_SETTINGS },
  setExportSettings: (partial) =>
    set((state) => ({
      exportSettings: { ...state.exportSettings, ...partial },
    })),

  /* ── Sync external store data into current project ── */
  syncFromStores: (data) =>
    set((state) => {
      if (!state.currentProject) return state;
      return {
        currentProject: {
          ...state.currentProject,
          elements: data.elements,
          keyframes: data.keyframes,
          cameraKeyframes: data.cameraKeyframes,
          camera: data.camera,
          duration: data.duration,
          updatedAt: Date.now(),
        },
      };
    }),
}));
