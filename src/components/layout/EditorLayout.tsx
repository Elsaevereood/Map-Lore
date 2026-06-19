'use client';

import React, { useCallback, useRef, useState } from 'react';
import {
  Undo2,
  Redo2,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Sparkles,
  Layers,
  Settings,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useMapStore } from '@/stores/useMapStore';
import { useProject } from '@/stores/useProject';
import './EditorLayout.css';

/* ─────────────────────────────────────────────────────────────
   EditorLayout — the main shell of the MapLore editor.

   Slot-based composition:
     toolPanel     → left sidebar (48 px)
     canvas        → centre map area
     propertyPanel → right sidebar (280 px, collapsible)
     timeline      → bottom panel (200 px, collapsible)
     aiPanel       → floating AI command overlay
   ───────────────────────────────────────────────────────────── */

interface EditorLayoutProps {
  toolPanel: React.ReactNode;
  canvas: React.ReactNode;
  propertyPanel: React.ReactNode;
  timeline: React.ReactNode;
  aiPanel?: React.ReactNode;
}

export default function EditorLayout({
  toolPanel,
  canvas,
  propertyPanel,
  timeline,
  aiPanel,
}: EditorLayoutProps) {
  /* ── Store ── */
  const {
    showPropertyPanel: isPropertyPanelOpen,
    showTimeline: isTimelineOpen,
    showAIPanel: isAiPanelOpen,
    togglePropertyPanel,
    toggleTimeline,
    toggleAIPanel: toggleAiPanel,
    camera,
    setCamera,
  } = useMapStore();

  const {
    currentProject,
    // we would update project here, or local state
  } = useProject();

  const projectName = currentProject?.name || 'Untitled Map';
  const setProjectName = (name: string) => {};
  
  const canUndo = false;
  const canRedo = false;
  const undo = () => {};
  const redo = () => {};
  
  const zoom = camera.zoom;
  const setZoom = (z: number) => setCamera({ zoom: z });

  /* ── Local state for editing project name ── */
  const [isEditingName, setIsEditingName] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const handleNameDoubleClick = useCallback(() => {
    setIsEditingName(true);
    setTimeout(() => nameInputRef.current?.select(), 0);
  }, []);

  const commitName = useCallback(() => {
    setIsEditingName(false);
    const val = nameInputRef.current?.value.trim();
    if (val) setProjectName(val);
  }, [setProjectName]);

  /* ── Zoom helpers ── */
  const zoomIn = useCallback(() => setZoom(Math.min(zoom + 0.5, 20)), [zoom, setZoom]);
  const zoomOut = useCallback(() => setZoom(Math.max(zoom - 0.5, 1)), [zoom, setZoom]);

  /* ── Dynamic grid template ── */
  const gridCols = `var(--toolbar-width) 1fr ${isPropertyPanelOpen ? 'var(--property-width)' : '0px'}`;
  const gridRows = `var(--topbar-height) 1fr ${isTimelineOpen ? 'var(--timeline-height)' : '0px'}`;

  return (
    <div
      className="editor-layout"
      style={
        {
          '--grid-cols': gridCols,
          '--grid-rows': gridRows,
        } as React.CSSProperties
      }
    >
      {/* ════════════════════ TOP BAR ════════════════════ */}
      <header className="topbar">
        {/* Logo */}
        <div className="topbar-logo">
          <div className="topbar-logo-mark">M</div>
          <span className="topbar-logo-text">MapLore</span>
        </div>

        {/* Divider */}
        <div className="topbar-divider" />

        {/* Project name */}
        <div className="topbar-project" onDoubleClick={handleNameDoubleClick}>
          {isEditingName ? (
            <input
              ref={nameInputRef}
              className="topbar-project-input"
              defaultValue={projectName}
              onBlur={commitName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitName();
                if (e.key === 'Escape') setIsEditingName(false);
              }}
              autoFocus
            />
          ) : (
            <span className="topbar-project-name">{projectName}</span>
          )}
        </div>

        {/* Spacer */}
        <div className="topbar-spacer" />

        {/* Undo / Redo */}
        <div className="topbar-group">
          <button
            className="btn btn-icon topbar-btn"
            disabled={!canUndo}
            title="Undo"
          >
            <Undo2 size={16} />
          </button>
          <button
            className="btn btn-icon topbar-btn"
            disabled={!canRedo}
            title="Redo"
          >
            <Redo2 size={16} />
          </button>
        </div>

        <div className="topbar-divider" />

        {/* Zoom */}
        <div className="topbar-group">
          <button className="btn btn-icon topbar-btn" onClick={zoomOut} title="Zoom Out">
            <ZoomOut size={16} />
          </button>
          <span className="topbar-zoom-label">{Math.round(zoom * 100 / 3)}%</span>
          <button className="btn btn-icon topbar-btn" onClick={zoomIn} title="Zoom In">
            <ZoomIn size={16} />
          </button>
        </div>

        <div className="topbar-divider" />

        {/* Layers / Settings */}
        <div className="topbar-group">
          <button className="btn btn-icon topbar-btn" title="Layers">
            <Layers size={16} />
          </button>
          <button className="btn btn-icon topbar-btn" title="Settings">
            <Settings size={16} />
          </button>
        </div>

        <div className="topbar-divider" />

        {/* Export */}
        <button className="btn btn-primary topbar-export">
          <Download size={14} />
          Export
        </button>
      </header>

      {/* ════════════════════ TOOL PANEL ════════════════════ */}
      <aside className="toolpanel-slot">{toolPanel}</aside>

      {/* ════════════════════ MAP CANVAS ════════════════════ */}
      <main className="canvas-slot">{canvas}</main>

      {/* ════════════════════ PROPERTY PANEL ════════════════════ */}
      <aside className={`property-slot ${isPropertyPanelOpen ? 'open' : 'closed'}`}>
        {/* Toggle button (anchored at left edge of property panel) */}
        <button
          className="panel-toggle panel-toggle-right"
          onClick={togglePropertyPanel}
          title={isPropertyPanelOpen ? 'Collapse panel' : 'Expand panel'}
        >
          {isPropertyPanelOpen ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
        {isPropertyPanelOpen && (
          <div className="property-content animate-slide-in-right">
            {propertyPanel}
          </div>
        )}
      </aside>

      {/* ════════════════════ TIMELINE ════════════════════ */}
      <div className={`timeline-slot ${isTimelineOpen ? 'open' : 'closed'}`}>
        {/* Toggle button */}
        <button
          className="panel-toggle panel-toggle-bottom"
          onClick={toggleTimeline}
          title={isTimelineOpen ? 'Collapse timeline' : 'Expand timeline'}
        >
          {isTimelineOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
        {isTimelineOpen && (
          <div className="timeline-content animate-slide-in">
            {timeline}
          </div>
        )}
      </div>

      {/* ════════════════════ AI PANEL TOGGLE ════════════════════ */}
      <button
        className={`ai-toggle ${isAiPanelOpen ? 'active' : ''}`}
        onClick={toggleAiPanel}
        title="AI Command"
      >
        <Sparkles size={18} />
      </button>

      {/* ════════════════════ AI PANEL OVERLAY ════════════════════ */}
      {isAiPanelOpen && aiPanel && (
        <div className="ai-panel-overlay animate-scale-in">{aiPanel}</div>
      )}
    </div>
  );
}
