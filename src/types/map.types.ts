/**
 * MapLore — Core Type Definitions
 * ================================
 * All TypeScript types for the MapLore cinematic history map editor.
 * Every domain type lives here as the single source of truth.
 */

// ---------------------------------------------------------------------------
// Enum-like union types
// ---------------------------------------------------------------------------

/** The kind of element that can be placed on the map canvas. */
export type ElementType =
  | 'highlight'
  | 'label'
  | 'arrow'
  | 'polygon'
  | 'icon'
  | 'effect';

/** Tool the user can activate from the toolbar. */
export type ToolType =
  | 'select'
  | 'pan'
  | 'highlight'
  | 'label'
  | 'arrow'
  | 'polygon'
  | 'circle'
  | 'rectangle'
  | 'lasso'
  | 'icon'
  | 'effect';

/** Easing curve applied to keyframe interpolation. */
export type EasingType =
  | 'linear'
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out'
  | 'bounce';

/** Visual style for arrow elements. */
export type ArrowStyle =
  | 'straight'
  | 'curved'
  | 'dashed'
  | 'multi-point'
  | 'animated'
  | 'double-headed';

/** Semantic category of a label element. */
export type LabelType =
  | 'text'
  | 'country-name'
  | 'region-name'
  | 'sea-ocean'
  | 'watermark'
  | 'callout';

/** Visual effect overlaid on the map. */
export type EffectType =
  | 'heatmap'
  | 'fog-of-war'
  | 'pulse'
  | 'gradient-fill'
  | 'animated-border'
  | 'vignette';

/** Supported export file formats. */
export type ExportFormat = 'mp4' | 'png' | 'gif';

/** Canvas aspect ratio for exports and preview. */
export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5';

/** Pre-built animation presets that can be applied to elements. */
export type AnimationPreset =
  | 'fade-in'
  | 'fade-out'
  | 'pop-in'
  | 'slide-in'
  | 'draw-on'
  | 'highlight-sweep'
  | 'camera-fly-to';

// ---------------------------------------------------------------------------
// Template
// ---------------------------------------------------------------------------

/**
 * A map template defines the visual style of the map canvas —
 * colors, fonts, borders, and the underlying MapLibre style.
 */
export interface MapTemplate {
  /** Unique identifier (kebab-case). */
  id: string;
  /** Human-readable template name. */
  name: string;
  /** Short description shown in the template picker. */
  description: string;
  /** Emoji or URL used as a thumbnail placeholder. */
  thumbnail: string;
  /** MapLibre GL style object or URL string. */
  style: Record<string, any>;
  /** CSS color for oceans / water bodies. */
  oceanColor: string;
  /** CSS color for land masses. */
  landColor: string;
  /** CSS color for country borders. */
  borderColor: string;
  /** Border stroke width in px. */
  borderWidth: number;
  /** Primary font family for map labels. */
  fontFamily: string;
  /** CSS color for map labels. */
  labelColor: string;
}

// ---------------------------------------------------------------------------
// Region preset
// ---------------------------------------------------------------------------

/** A saved camera position that frames a specific geographic region. */
export interface RegionPreset {
  /** Unique identifier (kebab-case). */
  id: string;
  /** Human-readable name shown in the region picker. */
  name: string;
  /** [longitude, latitude] center of the region. */
  center: [number, number];
  /** Zoom level. */
  zoom: number;
  /** Optional map bearing in degrees (0 = north-up). */
  bearing?: number;
  /** Optional camera pitch in degrees (0 = top-down). */
  pitch?: number;
}

// ---------------------------------------------------------------------------
// Map elements — base + specializations
// ---------------------------------------------------------------------------

/** Fields shared by every map element. */
export interface MapElement {
  /** UUID. */
  id: string;
  /** Discriminator for the element union. */
  type: ElementType;
  /** User-editable display name shown in the layer list. */
  name: string;
  /** Whether the element is currently rendered. */
  visible: boolean;
  /** Element opacity (0–1). */
  opacity: number;
  /** Stacking order — higher values render on top. */
  zIndex: number;
  /** When true the element cannot be selected or moved. */
  locked: boolean;
  /** Unix-ms timestamp when the element was created. */
  createdAt: number;
}

/** A country / region highlight (filled polygon from GeoJSON). */
export interface HighlightElement extends MapElement {
  type: 'highlight';
  /** GeoJSON feature id of the highlighted polygon. */
  featureId: string;
  /** ISO 3166-1 alpha-3 country code. */
  countryCode: string;
  /** Human-readable country / region name. */
  countryName: string;
  /** Fill color (CSS). */
  fillColor: string;
  /** Fill opacity (0–1). */
  fillOpacity: number;
  /** Border stroke color (CSS). */
  borderColor: string;
  /** Border stroke width in px. */
  borderWidth: number;
  /** Border stroke dash style. */
  borderStyle: 'solid' | 'dashed' | 'dotted';
  /** Whether to render a drop shadow under the polygon. */
  dropShadow: boolean;
  /** CSS blend mode applied to the fill. */
  blendMode: 'normal' | 'multiply' | 'screen';
}

/** A text label placed at geographic coordinates. */
export interface LabelElement extends MapElement {
  type: 'label';
  /** Semantic sub-type that drives default styling. */
  labelType: LabelType;
  /** The text content rendered on the map. */
  text: string;
  /** [longitude, latitude] anchor point. */
  coordinates: [number, number];
  /** CSS font-family. */
  fontFamily: string;
  /** Font size in px. */
  fontSize: number;
  /** Font weight. */
  fontWeight: 'normal' | 'bold';
  /** Letter spacing in em units. */
  letterSpacing: number;
  /** Text color (CSS). */
  color: string;
  /** Whether to render a text shadow for contrast. */
  textShadow: boolean;
  /** Rotation in degrees (clockwise). */
  rotation: number;
  /** Optional background color behind the text. */
  backgroundColor: string | null;
  /** Padding around the text when a background is used (px). */
  padding: number;
  /** Optional entrance / exit animation preset. */
  animation: AnimationPreset | null;
}

/** An arrow / route drawn between two or more points. */
export interface ArrowElement extends MapElement {
  type: 'arrow';
  /** Visual style variant. */
  arrowStyle: ArrowStyle;
  /** Ordered [longitude, latitude] waypoints. */
  points: [number, number][];
  /** Stroke color (CSS). */
  color: string;
  /** Stroke width in px. */
  width: number;
  /** Dash pattern style. */
  lineStyle: 'solid' | 'dashed' | 'dotted';
  /** Arrowhead shape at the end point. */
  arrowheadStyle: 'none' | 'filled' | 'open' | 'military';
  /** Whether to render a glow / bloom around the stroke. */
  glowEffect: boolean;
  /** Draw progress 0–100 for the animated "draw-on" effect. */
  drawProgress: number;
}

/** A freeform polygon / shape drawn on the map. */
export interface PolygonElement extends MapElement {
  type: 'polygon';
  /** Ordered [longitude, latitude] vertices. */
  points: [number, number][];
  /** Fill color (CSS). */
  fillColor: string;
  /** Fill opacity (0–1). */
  fillOpacity: number;
  /** Border stroke color (CSS). */
  borderColor: string;
  /** Border stroke width in px. */
  borderWidth: number;
  /** Whether the polygon is closed (first == last point). */
  closed: boolean;
}

/** An icon / marker placed at a geographic point. */
export interface IconElement extends MapElement {
  type: 'icon';
  /** Reference to an IconDefinition id. */
  iconId: string;
  /** [longitude, latitude] placement. */
  coordinates: [number, number];
  /** Rendered size in px. */
  size: number;
  /** Rotation in degrees (clockwise). */
  rotation: number;
  /** CSS color tint applied to the icon. */
  colorTint: string;
  /** Optional text label rendered beside the icon. */
  label: string | null;
}

/** A visual effect layer (fog-of-war, heatmap, etc.). */
export interface EffectElement extends MapElement {
  type: 'effect';
  /** Which effect to render. */
  effectType: EffectType;
  /** Country code, region id, or polygon coordinates defining the area. */
  targetArea: string | [number, number][];
  /** Effect intensity (0–1). */
  intensity: number;
  /** Primary effect color (CSS). */
  color: string;
  /** Optional secondary color for gradients / bi-tonal effects. */
  secondaryColor?: string;
}

/** Discriminated union of all concrete element types. */
export type AnyMapElement =
  | HighlightElement
  | LabelElement
  | ArrowElement
  | PolygonElement
  | IconElement
  | EffectElement;

// ---------------------------------------------------------------------------
// Animation / Keyframes
// ---------------------------------------------------------------------------

/** A single keyframe that records a property value at a point in time. */
export interface Keyframe {
  /** UUID. */
  id: string;
  /** The element this keyframe belongs to. */
  elementId: string;
  /** Time offset in seconds from the start of the timeline. */
  time: number;
  /** The properties being animated (e.g. { opacity: 0, fillColor: '#f00' }). */
  properties: Record<string, any>;
  /** Easing curve from this keyframe to the next. */
  easing: EasingType;
}

/** Snapshot of the camera at a point in time. */
export interface CameraState {
  /** [longitude, latitude] map center. */
  center: [number, number];
  /** Zoom level. */
  zoom: number;
  /** Bearing in degrees. */
  bearing: number;
  /** Pitch in degrees. */
  pitch: number;
}

/** A camera keyframe in the timeline. */
export interface CameraKeyframe {
  id: string;
  /** Time offset in seconds. */
  time: number;
  /** Camera state at this time. */
  state: CameraState;
  /** Easing curve to the next camera keyframe. */
  easing: EasingType;
}

// ---------------------------------------------------------------------------
// Project
// ---------------------------------------------------------------------------

/** A complete MapLore project — the top-level serializable unit. */
export interface Project {
  /** UUID. */
  id: string;
  /** User-editable project name. */
  name: string;
  /** Id of the MapTemplate used. */
  templateId: string;
  /** Id of the initial RegionPreset. */
  regionId: string;
  /** All map elements in the project. */
  elements: AnyMapElement[];
  /** Element-level keyframes. */
  keyframes: Keyframe[];
  /** Camera keyframes for cinematic movement. */
  cameraKeyframes: CameraKeyframe[];
  /** Total timeline duration in seconds. */
  duration: number;
  /** Unix-ms timestamp when the project was created. */
  createdAt: number;
  /** Unix-ms timestamp of the last edit. */
  updatedAt: number;
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

/** Settings for rendering / exporting the project. */
export interface ExportSettings {
  /** Output file format. */
  format: ExportFormat;
  /** Canvas aspect ratio. */
  aspectRatio: AspectRatio;
  /** Output resolution preset. */
  resolution: '720p' | '1080p' | '4k';
  /** Frames per second. */
  fps: number;
  /** Whether to overlay a MapLore watermark. */
  watermark: boolean;
}

// ---------------------------------------------------------------------------
// AI Command
// ---------------------------------------------------------------------------

/** A structured command produced by parsing natural-language AI input. */
export interface AICommand {
  /** The action to perform. */
  action:
    | 'highlight'
    | 'remove-highlight'
    | 'zoom'
    | 'label'
    | 'arrow'
    | 'dashed-line'
    | 'dotted-route'
    | 'polygon'
    | 'city-marker'
    | 'camera'
    | 'fade-out'
    | 'change-color';
  /** Target element name, country, or id. */
  target?: string;
  /** CSS color value. */
  color?: string;
  /** Text content (for labels). */
  text?: string;
  /** Origin location name (for arrows / routes). */
  from?: string;
  /** Destination location name (for arrows / routes). */
  to?: string;
  /** [longitude, latitude] coordinate. */
  coordinates?: [number, number];
  /** Zoom level. */
  zoom?: number;
  /** Camera pitch in degrees. */
  pitch?: number;
  /** Camera bearing in degrees. */
  bearing?: number;
  /** Rotation in degrees. */
  rotation?: number;
  /** Time offset in seconds. */
  time?: number;
  /** Opacity (0–1). */
  opacity?: number;
}

// ---------------------------------------------------------------------------
// Icon library
// ---------------------------------------------------------------------------

/** Definition of a reusable map icon / marker. */
export interface IconDefinition {
  /** Unique identifier (kebab-case). */
  id: string;
  /** Human-readable name. */
  name: string;
  /** Semantic category for filtering. */
  category: 'military' | 'city' | 'flag' | 'port' | 'capital' | 'general';
  /** SVG `d` attribute path data. */
  svgPath: string;
  /** Default rendered size in px. */
  defaultSize: number;
}
