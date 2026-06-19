'use client';

import React from 'react';
import {
  MousePointer2,
  Hand,
  Globe2,
  Map,
  Pentagon,
  Lasso,
  Square,
  Circle,
  Type,
  MessageSquare,
  MoveRight,
  CornerRightDown,
  Minus,
  Route,
  MapPin,
  Shield,
  Flag,
  CloudFog,
  Radio,
  Flame,
  Camera,
} from 'lucide-react';
import { useMapStore, type ToolType } from '@/stores/useMapStore';
import './ToolPanel.css';

/* ─────────────────────────────────────────────────────────────
   ToolPanel — vertical icon-only toolbar on the left (48 px).
   Groups of tools separated by thin dividers.
   ───────────────────────────────────────────────────────────── */

interface ToolDef {
  id: ToolType;
  label: string;
  icon: React.ReactNode;
}

const ICON_SIZE = 18;

const toolGroups: (ToolDef[] | 'separator')[] = [
  /* ── Navigation ── */
  [
    { id: 'select',    label: 'Select',           icon: <MousePointer2 size={ICON_SIZE} /> },
    { id: 'pan',       label: 'Pan',              icon: <Hand size={ICON_SIZE} /> },
  ],
  'separator',

  /* ── Highlight ── */
  [
    { id: 'highlight', label: 'Country Highlight', icon: <Globe2 size={ICON_SIZE} /> },
    { id: 'highlight', label: 'Region Highlight',  icon: <Map size={ICON_SIZE} /> },
    { id: 'polygon',   label: 'Custom Polygon',    icon: <Pentagon size={ICON_SIZE} /> },
    { id: 'polygon',   label: 'Lasso',             icon: <Lasso size={ICON_SIZE} /> },
    { id: 'polygon',   label: 'Rectangle',         icon: <Square size={ICON_SIZE} /> },
    { id: 'polygon',   label: 'Circle',            icon: <Circle size={ICON_SIZE} /> },
  ],
  'separator',

  /* ── Label ── */
  [
    { id: 'label',     label: 'Text Label',        icon: <Type size={ICON_SIZE} /> },
    { id: 'label',     label: 'Callout',            icon: <MessageSquare size={ICON_SIZE} /> },
  ],
  'separator',

  /* ── Draw ── */
  [
    { id: 'arrow',     label: 'Straight Arrow',     icon: <MoveRight size={ICON_SIZE} /> },
    { id: 'arrow',     label: 'Curved Arrow',       icon: <CornerRightDown size={ICON_SIZE} /> },
    { id: 'arrow',     label: 'Dashed Line',        icon: <Minus size={ICON_SIZE} /> },
    { id: 'arrow',     label: 'Multi-point Path',   icon: <Route size={ICON_SIZE} /> },
  ],
  'separator',

  /* ── Icon ── */
  [
    { id: 'icon',      label: 'City Marker',        icon: <MapPin size={ICON_SIZE} /> },
    { id: 'icon',      label: 'Military Icon',      icon: <Shield size={ICON_SIZE} /> },
    { id: 'icon',      label: 'Flag',               icon: <Flag size={ICON_SIZE} /> },
  ],
  'separator',

  /* ── Effects ── */
  [
    { id: 'effect',   label: 'Fog of War',         icon: <CloudFog size={ICON_SIZE} /> },
    { id: 'effect',   label: 'Pulse Effect',       icon: <Radio size={ICON_SIZE} /> },
    { id: 'effect',   label: 'Heatmap',            icon: <Flame size={ICON_SIZE} /> },
  ],
  'separator',

  /* ── Camera ── */
  [
    { id: 'select',    label: 'Camera Controls',    icon: <Camera size={ICON_SIZE} /> },
  ],
];

export default function ToolPanel() {
  const activeTool = useMapStore((s) => s.activeTool);
  const setActiveTool = useMapStore((s) => s.setActiveTool);

  return (
    <nav className="tool-panel" aria-label="Editor tools">
      <div className="tool-panel-inner">
        {toolGroups.map((group, gi) => {
          if (group === 'separator') {
            return <div key={`sep-${gi}`} className="tool-separator" />;
          }

          return (
            <div key={`grp-${gi}`} className="tool-group">
              {group.map((tool, ti) => {
                const isActive = activeTool === tool.id;
                return (
                  <button
                    key={`${tool.id}-${ti}`}
                    className={`tool-btn tooltip ${isActive ? 'active' : ''}`}
                    data-tooltip={tool.label}
                    onClick={() => setActiveTool(tool.id)}
                    aria-label={tool.label}
                    aria-pressed={isActive}
                  >
                    <span className="tool-btn-icon">{tool.icon}</span>
                    {isActive && <span className="tool-btn-glow" />}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
