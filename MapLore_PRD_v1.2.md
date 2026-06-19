# MapLore — Product Requirements Document
**Version:** 1.1
**Date:** May 2026
**Owner:** Aniket (Histobit)
**Product Name:** MapLore
**Status:** Approved for Build

---

## 1. What MapLore Is

MapLore is a web-based map animation tool for history YouTubers, geopolitics creators, and educators. Users pick a styled map template, build a timeline of animated actions (highlights, labels, arrows, camera moves), and export as MP4 video or PNG image.

It replaces the 4-6 hour After Effects workflow that history creators currently use to make animated maps. MapLore does the same job in under 30 minutes.

**One sentence:** Cinematic animated history maps in minutes, not hours.

**Competitors researched:**
- Mapimator (closest competitor, strong on travel and cinematic animation)
- MapAnimation.io (AI text-to-map, no visual editor)
- MapStory (research tool, LLM-powered, not launched publicly)
- GEOLayers for After Effects (professional tool, requires After Effects license)
- Mapcreator (newsroom tool, enterprise pricing)

**MapLore's gap in the market:** None of the above combine cinematic history-specific templates with a full keyframe timeline AND custom polygon drawing AND natural language AI commands AND free-to-start pricing. That combination is MapLore's position.

---

## 2. Target Users

**Primary:** History YouTubers and short-form creators (Shorts, Reels, TikTok) making content about military history, ancient civilizations, geopolitics, and war. Audience aged 18-60 in US, UK, Canada, Australia.

**Secondary:** Geography and history teachers, documentary makers, journalists covering geopolitics, podcast creators adding visual content.

**User pain today:**
- Hiring a designer costs $300-500 per map video and takes days
- After Effects + GEOLayers requires motion design skill and 4-6 hours per map
- Google Maps is generic, cannot be customized, cannot be animated
- Existing tools (MapChart, Inkarnate) are static only or too game-focused
- Mapimator is travel-focused, not history-optimized, limited editing control

---

## 3. Launch Strategy

**Phase 0 — Waitlist (before build is done)**
- Launch a single landing page immediately. Email capture only.
- Headline: "MapLore is coming. Cinematic history maps in minutes."
- Target: 200-500 email signups before beta opens
- Promotion: Histobit YouTube community tab, Shorts, Twitter/X, Reddit (r/history, r/LearnUselessTalents, r/HistoryMemes)

**Phase 1 — Closed Beta**
- Invite 10 hand-picked history creators from waitlist
- Free Pro access for 60 days in exchange for weekly feedback
- Fix top 5 complaints before public launch

**Phase 2 — Public Launch**
- Open to full waitlist with paid plans
- Product Hunt launch
- Twitter/X announcement with demo video made using MapLore itself

---

## 4. Complete Editor Tool Set

This is the full list of tools inside the MapLore editor. Every tool below creates an element that is independently keyframe-able on the timeline.

### 4.1 Selection and Navigation Tools

| Tool | What it does |
|------|-------------|
| **Pan tool** | Click and drag to move the map view |
| **Zoom tool** | Scroll or pinch to zoom in/out |
| **Select tool** | Click any element on the canvas to select and edit it |
| **Multi-select** | Shift-click or drag box to select multiple elements |

### 4.2 Highlight Tools

| Tool | What it does |
|------|-------------|
| **Country highlight** | Click any country to fill it with color. Uses Natural Earth border data. Exact country shape, not approximate. |
| **Region highlight** | Click a state, province, or administrative region within a country |
| **Custom polygon** | Click multiple points to draw any irregular shape, close it, fill with color. For areas that don't match any country border — a valley, a battlefield, a trade zone, a historical territory. AI command: "draw polygon around northern France" |
| **Lasso highlight** | Freehand draw. Click and drag to sketch any shape. Good for rough territory outlines. |
| **Rectangle highlight** | Draw a rectangle over any area |
| **Circle highlight** | Draw a circle centered on any point with adjustable radius |

All highlight tools share the same property panel:
- Fill color (hex picker or preset palette)
- Fill opacity (0-100%)
- Border color
- Border width
- Border style (solid, dashed, dotted)
- Drop shadow (on/off, blur, color)
- Blend mode (normal, multiply, screen)

### 4.3 Label Tools

| Tool | What it does |
|------|-------------|
| **Text label** | Click anywhere and type. Label anchored to that map coordinate. Moves with the map when camera pans. |
| **Country name label** | Auto-places the country name in the center of the highlighted country. Font scales with country size. |
| **Region name label** | Same as above for sub-regions |
| **Sea/ocean label** | Curved text that follows a custom path. For labeling bodies of water the way Epic History TV does. |
| **Watermark label** | Fixed to canvas corner (not map coordinate). Does not move with camera. Used for channel name, date, or "Made with MapLore." |
| **Callout box** | Label with a connecting line pointing to a specific location. Like a speech bubble without the speech. |

Label property panel:
- Font family (EB Garamond, Manrope, or custom upload)
- Font size
- Font weight (regular, bold)
- Letter spacing
- Color
- Text shadow (on/off)
- Rotation angle
- Background fill (none, solid, semi-transparent)
- Padding
- Appear/disappear animation (fade, slide, scale)

### 4.4 Arrow and Line Tools

| Tool | What it does |
|------|-------------|
| **Straight arrow** | Point A to point B. One-click draw. |
| **Curved arrow** | Bezier curve between two points. Drag the midpoint to adjust the curve. Good for naval routes. |
| **Dashed line** | Same as arrow but no arrowhead. For borders, front lines, supply routes. |
| **Multi-point path** | Click multiple waypoints to draw a route. Army march paths, trade routes. |
| **Animated path** | Path that draws itself on screen over time. The dotted blue line from China to Gwadar in your reference video. |
| **Double-headed arrow** | Arrows at both ends. For showing mutual conflict or trade. |
| **River/coastline trace** | Freehand draw following terrain. For adding or highlighting natural features. |

Arrow and line property panel:
- Color
- Width/thickness
- Style (solid, dashed, dotted)
- Arrowhead style (none, filled, open, military)
- Opacity
- Animated draw-on speed (how fast the line draws itself)
- Glow effect (on/off, for glowing route lines)

### 4.5 Icon and Marker Tools

| Tool | What it does |
|------|-------------|
| **City marker** | Small dot or square at a city location. Click map to place, search by city name. |
| **Military icon** | Army unit icons (infantry, cavalry, navy, artillery). From a curated history-specific icon library. |
| **Flag icon** | Country or faction flag placed at a location |
| **Port/ship icon** | For trade routes and naval history (like the Gwadar Port icon in your reference) |
| **Star/capital icon** | Marks a capital city |
| **Custom icon upload** | User uploads their own PNG icon (transparent background). Placed on map and animatable. |
| **Icon cluster** | Group multiple icons together for battle formations |

Icon property panel:
- Size
- Rotation
- Color tint
- Opacity
- Scale animation (pop-in effect)
- Label attached (icon + text label as one unit)

### 4.6 Camera Tools

| Tool | What it does |
|------|-------------|
| **Pan** | Move the camera view horizontally or vertically |
| **Zoom in/out** | Change zoom level smoothly. All zoom transitions are animated between keyframes. |
| **2D rotation** | Rotate the entire map frame. This is the effect in your reference screenshots — the map tilting on a diagonal while zooming in. |
| **Tilt (pitch)** | Slight 3D perspective tilt, like the Pakistan/China screenshots. Creates the impression of depth without full 3D. |
| **Focus on country** | One-click: camera pans and zooms to fit a named country in frame. AI command: "zoom to Pakistan." |
| **Reset view** | Camera snaps back to the initial template view |

Camera notes:
- All camera movements are keyframe-able
- Easing options per keyframe: linear, ease-in, ease-out, ease-in-out
- Camera transitions between keyframes are smooth by default

### 4.7 Special Effect Tools

| Tool | What it does |
|------|-------------|
| **Heatmap overlay** | Color gradient across a region based on intensity. For showing military strength, population density, control zones. |
| **Fog of war** | Dark semi-transparent overlay over regions. Reveal by removing the fog on a keyframe. |
| **Pulse effect** | A ripple/pulse animation on a city or point. Good for showing a capital or a battle location. |
| **Gradient fill** | Country fill that transitions between two colors. |
| **Animated border** | Country border that draws itself on screen (like a highlight appearing dramatically). |
| **Cloud/vignette overlay** | Atmospheric edge darkening or cloud texture. Adds cinematic feel to the frame. |

---

## 5. Timeline and Animation System

The timeline is the core of MapLore. It is the main reason MapLore is better than static map tools.

### How it works

- Timeline runs along the bottom of the editor
- Every element on the map has its own track (row) in the timeline
- User scrubs to a time position, changes any property, MapLore records a keyframe automatically
- Between two keyframes, all properties tween (animate) smoothly
- Easing can be set per keyframe (linear, ease-in, ease-out, ease-in-out, bounce)

### Timeline controls

- Play / Pause
- Scrub (drag the playhead to any point)
- Jump to start / end
- Loop preview (on/off)
- Zoom timeline in/out (see more or fewer seconds)
- Current time indicator (shows exactly what second you're at)
- Total duration control (set video length from 5 to 60 seconds)

### Keyframe types

Every property of every element is keyframe-able independently:
- Highlight fill color
- Highlight opacity
- Label visibility (on/off)
- Label position
- Label font size
- Arrow opacity
- Arrow draw progress (0% to 100%, for animated draw-on)
- Icon position
- Icon scale
- Camera pan X, pan Y
- Camera zoom level
- Camera rotation angle
- Camera tilt angle

### Prebuilt animation presets (one-click)

- Fade in (element appears gradually)
- Fade out (element disappears gradually)
- Pop in (element scales from 0 to full size)
- Slide in from edge
- Draw on (for lines and arrows)
- Highlight sweep (color fills the country from left to right)
- Camera fly-to (camera moves to focus on selected element)

---

## 6. AI Command Panel

User can type natural language commands instead of clicking tools manually.

The AI command panel is a text input at the side of the editor. User types a command, hits Enter, the action executes on the map.

### Commands the AI understands (v1)

| Command | What happens |
|---------|-------------|
| "highlight India in red" | India fills red |
| "highlight France and Germany in blue" | Both countries fill blue |
| "remove highlight from Italy" | Italy returns to default |
| "zoom to Pakistan" | Camera pans and zooms to Pakistan |
| "zoom out to show all of Europe" | Camera adjusts to fit Europe |
| "add label Berlin" | Label "Berlin" placed at Berlin's coordinates |
| "add label 'Battle of Gaugamela' at northern Iraq" | Label placed at approximate coordinates of northern Iraq |
| "draw arrow from France to Russia" | Arrow drawn between country centroids |
| "draw dashed line from China to Pakistan" | Dashed line between centroids |
| "draw dotted route from Beijing to Gwadar Port" | Multi-point dotted path |
| "add city marker at Constantinople" | City marker placed at Istanbul coordinates |
| "highlight the Balkan region" | Highlights relevant countries (Bulgaria, Serbia, Romania, etc.) |
| "draw polygon around northern Africa" | AI draws a rough polygon over North Africa |
| "set camera rotation to 15 degrees" | Map frame rotates 15 degrees |
| "fade out Pakistan at 5 seconds" | Keyframe added: Pakistan opacity 0 at 5s |
| "change highlight color of India to orange" | Updates fill color |

### How AI commands work technically

1. User types command in text box
2. Frontend sends command text to OpenRouter API (Gemini Flash model, nearly zero cost)
3. Prompt to AI: "You are a map editor command parser. Convert the user's command into a JSON action. Return only valid JSON."
4. AI returns structured JSON: `{action: "highlight", target: "IND", color: "#FF0000", opacity: 0.7}`
5. Frontend reads JSON and applies the action to the MapLibre map layer
6. Action is automatically added as a keyframe at the current timeline position

---

## 7. Modular Architecture (The Law of This Project)

This section is not optional. Every developer, human or AI, working on MapLore must follow this architecture. Deviating from it is what kills projects when new features are added.

### Why This Matters

When code is not modular, adding a new feature requires touching existing files. Touching existing files breaks things that already work. The more features added, the more fragile the system becomes. This killed the previous MapLore build.

The solution: every feature lives in its own isolated file. New features get new files. Existing files are protected.

### The Non-Negotiable Rule

Every time a new feature is built, create a new file for it. Do not modify any existing file unless absolutely necessary. If an existing file must be modified, state exactly which line changes and why, before touching it.

This rule goes into every Claude Code prompt via the maplore-engineer skill. No exceptions.

### Mandatory Folder Structure

The folder structure below is the law of this project. Every file has one job. Claude Code is never allowed to put logic into the wrong file.

- MapCanvas.tsx: renders MapLibre map ONLY
- MapLayers.tsx: manages all data layers and zoom switching ONLY
- MapControls.tsx: pan, zoom, rotate, tilt controls ONLY
- HighlightTool.tsx: country and region highlighting ONLY
- LabelTool.tsx: text labels ONLY
- ArrowTool.tsx: arrows and lines ONLY
- PolygonTool.tsx: custom polygon and lasso drawing ONLY
- IconTool.tsx: icon placement ONLY
- CameraControls.tsx: camera keyframe controls ONLY
- EffectsTool.tsx: fog of war, pulse, heatmap ONLY
- Timeline.tsx: timeline UI ONLY
- KeyframeEngine.tsx: keyframe recording and playback ONLY
- TimelineTrack.tsx: individual track row ONLY
- ToolPanel.tsx: left sidebar tool selector ONLY
- PropertyPanel.tsx: right sidebar property editor ONLY
- TemplateSelector.tsx: template picker screen ONLY
- BrandingPanel.tsx: logo and color branding ONLY
- CommandParser.tsx: receives text, calls OpenRouter, returns JSON ONLY
- CommandInput.tsx: AI command text input UI ONLY
- ExportEngine.tsx: MP4 and PNG export logic ONLY
- ExportModal.tsx: export settings UI ONLY
- SignIn.tsx: sign in form ONLY
- SignUp.tsx: sign up form ONLY
- ProjectsGrid.tsx: saved projects list ONLY
- ProjectCard.tsx: individual project card ONLY
- useMap.ts: map state management hook
- useTimeline.ts: timeline state management hook
- useProject.ts: project save, load, delete hook
- useAuth.ts: auth state hook
- map.types.ts: ALL TypeScript types, imported everywhere else
- templates.ts: all 10 template configs in one place
- regions.ts: all region preset zoom bounds in one place
- icons.ts: icon library definitions

### File Responsibility Rules

| File | Allowed | Forbidden |
|------|---------|-----------|
| MapCanvas.tsx | Render MapLibre instance | Highlighting, labels, editing |
| MapLayers.tsx | Add, remove, switch data layers | Rendering visuals directly |
| HighlightTool.tsx | Fill country and region shapes | Labels or arrows |
| KeyframeEngine.tsx | Record and play keyframes | Map rendering |
| CommandParser.tsx | Parse AI text to JSON | Apply actions to map |
| ExportEngine.tsx | Capture frames and encode | Editing tools |

### How New Features Are Added Without Breaking Anything

When a new feature is requested:

1. Identify which single existing file is closest to the feature
2. If the feature only extends one file, add to that file only
3. If the feature touches more than one file, create a new file and connect it
4. Never rewrite an existing file to accommodate a new feature
5. Never refactor while adding a new feature

Example: Adding river highlighting later only touches MapLayers.tsx. Nothing else changes.

### Mandatory Claude Code Prompt Addition

Every single prompt generated by the maplore-engineer skill must contain this block:

FILES YOU MAY MODIFY: [exact list of files]
FILES YOU MUST NOT TOUCH: all other files
DO NOT refactor or improve anything outside this step.
DO NOT add features beyond what is described.
If you must modify an existing file, tell me which line before touching it.

If Claude Code touches files outside the allowed list, stop it immediately and run: git reset --hard HEAD~1

---

## 7A. Zoom-Level Data Switching (v1 Feature)

MapLore automatically switches data sources based on the user's zoom level. This logic lives entirely inside MapLayers.tsx. No other file knows this switching exists.

### Zoom Level Data Map

| Zoom | Data Source | What User Can Highlight |
|------|-------------|------------------------|
| 1-4 | Natural Earth low resolution | Continents |
| 5-7 | Natural Earth high resolution | Countries |
| 8-10 | Natural Earth Admin 1 | States, provinces, regions |
| 11-14 | OpenStreetMap administrative boundaries | Cities, districts, neighbourhoods |
| 15+ | Locked | Coming soon tooltip shown |

### River Highlighting (v1)

Natural Earth provides a free rivers and lakes dataset. This loads as a separate clickable layer in MapLayers.tsx only. When user clicks a river at any zoom level, it highlights in their chosen color.

Rivers included at launch: Nile, Euphrates, Tigris, Indus, Ganges, Danube, Rhine, Seine, Thames, Volga, Yangtze, Yellow River, Amazon, Mississippi, Congo.

AI command support: "highlight the Nile in blue" works automatically.

### How Zoom Switching Works in MapLibre

MapLibre supports minzoom and maxzoom properties on every layer natively. MapLayers.tsx sets these values. No other file is involved. The transition between layers is seamless as the user scrolls in or out.

### OSM Data Source

Use Protomaps free PMTiles or host OSM boundary GeoJSON as static files on Supabase Storage. Do not call the live OpenStreetMap tile API directly. It has strict rate limits that will block the app under load.

### Build Addition to Milestone 3

Two extra steps added to Milestone 3:

- Step 3.7: Add Natural Earth rivers dataset as a clickable layer in MapLayers.tsx
- Step 3.8: Add OSM administrative boundaries layer with zoom threshold at zoom 8

Estimated extra time: 2 days. No other milestones are affected because all changes are isolated to MapLayers.tsx.

---

## 8. Template Library

10 templates at launch. Each template is a complete visual preset: terrain style, ocean color, land style, border color, label font, overlay texture.

| # | Template Name | Inspired By | Style Description |
|---|---------------|-------------|-------------------|
| 1 | Cinematic Relief | Epic History TV | Painted hillshade terrain, warm browns, white borders, bold sans labels, deep blue ocean |
| 2 | Painted Atlas | Kings and Generals | Softer painted terrain, muted warm palette, italic serif labels, light blue ocean |
| 3 | Parchment Ancient | Old map illustration | Aged parchment background, hand-drawn texture, sepia palette, serif fonts, no ocean (tan background) |
| 4 | Flat Political | Modern infographic | Clean flat country fills, geometric sans labels, minimal texture, distinct ocean blue |
| 5 | Satellite Modern | Google Earth | Real satellite imagery base, white labels with drop shadow, deep dark ocean |
| 6 | Dark Cinematic | News broadcast style | Dark charcoal terrain, glowing highlight effect, high-contrast labels, near-black ocean |
| 7 | Vintage Atlas | 19th century atlas | Hatched textures, classical serif fonts, cream background, illustrated coastlines |
| 8 | Minimalist | Clean editorial | White background, one-color country fills, geometric labels, no terrain texture |
| 9 | Bold Relief 3D | Your reference screenshots | Strong shadow-driven raised look, vivid highlight colors (pink, green, orange), gray ocean, thick terrain shading |
| 10 | Battle Map Classic | Military map | Muted terrain, faction color fills, formation icons enabled by default, grid lines visible |

---

## 8. Export Options

| Format | Options |
|--------|---------|
| MP4 Video | 720p or 1080p, 30fps, H.264, up to 60 seconds |
| PNG Image | 1080p, 4K, custom resolution |
| GIF | 720p, up to 15 seconds (for social media previews) |
| Aspect ratios | 16:9 (YouTube), 9:16 (Shorts/Reels), 1:1 (Instagram square), 4:5 (Instagram portrait) |

**Export method for v1 (free, no server cost):**
Client-side export. The browser renders each frame of the animation and encodes the video locally on the user's machine. Slower than server-side (30-90 seconds per export depending on length and device speed) but costs zero to run. Upgrade to server-side export in v2 when there is revenue to cover it.

---

## 9. Pricing

### Cost reality per export (so pricing makes sense)

- MapLibre tiles: free
- Stadia Maps terrain tiles: free up to 200k/month
- OpenRouter AI commands: ~$0.001 per command (Gemini Flash pricing)
- Client-side export: $0 (user's machine does the work)
- Supabase storage per project: negligible
- **Total cost per map: nearly $0 during beta on free tier infrastructure**

### Pricing tiers

| Tier | Price | Maps per month | Features |
|------|-------|----------------|----------|
| **Free** | $0 forever | 5 maps/month | All templates, MP4 720p only, MapLore watermark on all exports, no timeline animation (static export only) |
| **Creator** | $12/month | 50 maps/month | All templates, MP4 1080p, PNG 4K, no watermark, full timeline animation, all editing tools, AI commands |
| **Pro** | $29/month | Unlimited maps | Everything in Creator + priority export, custom branding (channel logo replaces MapLore watermark), GIF export, early access to new templates |

**Annual discount:** 2 months free on any paid plan (roughly 16% off).

**Free tier strategy:**
- 5 maps per month is enough for a user to try the product properly
- Watermark on free exports means every shared map is free marketing
- No timeline animation on free tier is the key incentive to upgrade (static map only for free)
- No credit card required to sign up

**Pricing rationale:**
- $12 is below the psychological resistance of $15. Sits below ChatGPT Plus. Feels like an easy add-on.
- $29 is the "serious creator" tier. Users doing 10+ maps a month will not hesitate.
- At $12 Creator: margin is essentially 100% during beta since infrastructure costs are near zero.
- At $29 Pro: same. When server costs increase with scale, margins stay healthy.

---

## 10. Free Infrastructure Stack (Zero Cost to Build and Run)

Everything below has a free tier sufficient for development and beta (up to ~500 users).

| Layer | Tool | Free Tier Limit |
|-------|------|-----------------|
| Frontend framework | Next.js on Vercel Hobby | Free forever for personal/small projects |
| Map rendering | MapLibre GL JS | Completely free, open source |
| Map vector data | Natural Earth (countries, regions) | Free, public domain, no API key |
| Terrain tiles | Stadia Maps free tier | 200k tile requests/month free |
| Database and auth | Supabase free tier | 500MB database, 50k monthly active users |
| File storage | Supabase Storage free | 1GB (enough for beta project saves) |
| AI commands | OpenRouter (user's existing account) | Pay per use, Gemini Flash ~$0.001 per command |
| Video export | Client-side browser rendering | $0, user's machine does the work |
| Domain | Namecheap or Porkbun | ~$10/year one-time |
| Payments (when ready) | Stripe | Free to set up, 2.9% + $0.30 per transaction only |
| Version control | GitHub free | Unlimited private repos |

**When to upgrade:** When monthly revenue exceeds $200, move to Supabase Pro ($25/month) and Vercel Pro ($20/month) for better performance and limits. Keep client-side export until revenue exceeds $500/month, then add server-side export worker on Render.

---

## 11. Build Roadmap

This is the exact order of what gets built, step by step. Do not skip steps. Do not build step 3 before step 2 is working and tested in the browser.

### Milestone 0: Pre-Build Setup (Do This First, Before Any Code)
- [ ] Buy domain (maplore.io or maplore.app, check availability)
- [ ] Create GitHub account and private repo called `maplore`
- [ ] Create Supabase account and new project
- [ ] Create Vercel account and connect to GitHub repo
- [ ] Create OpenRouter account and add $5 of credits
- [ ] Create Stripe account (do not need to activate yet)
- [ ] Install Antigravity or Claude Code on your Mac and test with a "Hello World" Next.js project

### Milestone 1: Foundation (Target: Week 1-2)
- [ ] 1.1 — Next.js project created, deployed to Vercel, accessible at a URL (even if it's just a blank page)
- [ ] 1.2 — Supabase auth connected. User can sign up and sign in.
- [ ] 1.3 — MapLibre GL JS rendering a world map on screen (any default style)
- [ ] 1.4 — Sahara theme applied to the UI (colors, fonts, button styles)
- [ ] 1.5 — Basic layout: left sidebar, center map canvas, right property panel, bottom timeline bar (empty for now)

**Test after milestone 1:** Open the app. Sign up. See a world map on screen. The UI looks styled, not like a default grey website.

### Milestone 2: Templates and Map Styling (Target: Week 3-4)
- [ ] 2.1 — Template selector screen. Shows 3 template options with preview thumbnails.
- [ ] 2.2 — Template 1 (Cinematic Relief) fully styled in MapLibre. Terrain, ocean color, border style all correct.
- [ ] 2.3 — Template 9 (Bold Relief 3D) styled. This is your reference style from the screenshots.
- [ ] 2.4 — Template 3 (Parchment Ancient) styled.
- [ ] 2.5 — Region preset selector. User picks World, Europe, Asia, South Asia, Middle East, etc. Map flies to that region.

**Test after milestone 2:** Open app, pick Template 9, select South Asia, see a map that looks like your Pakistan/China reference screenshots.

### Milestone 3: Country Highlighting (Target: Week 5)
- [ ] 3.1 — Natural Earth country GeoJSON loaded as a MapLibre layer
- [ ] 3.2 — Click any country to highlight it in the default primary color (#c2652a)
- [ ] 3.3 — Click again to unhighlight
- [ ] 3.4 — Color picker in the right panel. User can change the highlight color.
- [ ] 3.5 — Opacity slider for highlight
- [ ] 3.6 — Multiple countries can be highlighted simultaneously in different colors

**Test after milestone 3:** Click India, it fills orange. Click China, it fills a different color. Change India's color to red using the color picker.

### Milestone 4: Labels, Arrows, and Drawing Tools (Target: Week 6-8)
- [ ] 4.1 — Text label tool. Click anywhere on map, type a label, it appears at that coordinate.
- [ ] 4.2 — Label property panel (font, size, color, rotation)
- [ ] 4.3 — Straight arrow tool. Click start point, click end point, arrow draws.
- [ ] 4.4 — Dashed line tool
- [ ] 4.5 — Custom polygon tool. Click multiple points to define a shape. Close it. Fill with color.
- [ ] 4.6 — Lasso (freehand draw) tool
- [ ] 4.7 — Circle and rectangle highlight tools
- [ ] 4.8 — City marker tool with search (type city name, marker placed at correct coordinates)
- [ ] 4.9 — Icon library panel with 20 military and historical icons

**Test after milestone 4:** Replicate one frame from your reference video. India orange, China pink, Pakistan green, "BHARAT" label placed correctly, dashed route line from China to Gwadar, Gwadar Port icon placed.

### Milestone 5: Camera Controls (Target: Week 9)
- [ ] 5.1 — Pan tool working (click and drag to move map view)
- [ ] 5.2 — Zoom control (scroll wheel and +/- buttons)
- [ ] 5.3 — 2D rotation (slider to rotate the entire frame 0-360 degrees)
- [ ] 5.4 — Tilt/pitch (slider for perspective tilt 0-60 degrees)
- [ ] 5.5 — "Focus on country" button. Select a country, camera flies to fit it in frame.
- [ ] 5.6 — Save camera state per project

**Test after milestone 5:** Set the map to match frame 3 from your reference video. Pakistan zoomed in, map tilted slightly, labels visible.

### Milestone 6: Timeline and Animation (Target: Week 10-12)
- [ ] 6.1 — Timeline UI component at the bottom of the editor. Shows time ruler and track rows for each element.
- [ ] 6.2 — Keyframe recording. User presses record, scrubs to a time, changes a property, keyframe appears on the track.
- [ ] 6.3 — Playback engine. Press play, all properties animate between keyframes.
- [ ] 6.4 — Easing controls per keyframe (linear, ease-in, ease-out)
- [ ] 6.5 — Camera movement keyframes (pan, zoom, rotation, tilt all keyframe-able)
- [ ] 6.6 — Element show/hide keyframes (element appears or disappears at a specific time)
- [ ] 6.7 — Animated path draw-on (line draws itself from 0% to 100% over time)
- [ ] 6.8 — Prebuilt animation presets (fade in, pop in, slide in)

**Test after milestone 6:** Recreate the full 5-frame sequence from your reference video as a 10-second animation. Play it back. It should match the feel of the original.

### Milestone 7: AI Command Panel (Target: Week 13)
- [ ] 7.1 — Text input panel in the editor sidebar
- [ ] 7.2 — OpenRouter API connected with Gemini Flash model
- [ ] 7.3 — Command parser prompt written and tested for 15 core commands
- [ ] 7.4 — Commands execute on the map (highlight, zoom, label, arrow, polygon)
- [ ] 7.5 — Commands create keyframes at the current timeline position automatically

**Test after milestone 7:** Type "highlight India in red, zoom to South Asia, add label Battle of Panipat at northern India." All three actions execute correctly.

### Milestone 8: Export (Target: Week 14)
- [ ] 8.1 — PNG export. Screenshot the current map frame at 1080p.
- [ ] 8.2 — MP4 export (client-side). Browser renders each frame, encodes to video.
- [ ] 8.3 — Aspect ratio selector (16:9, 9:16, 1:1, 4:5)
- [ ] 8.4 — Resolution selector (720p free, 1080p paid)
- [ ] 8.5 — Watermark applied automatically on free tier
- [ ] 8.6 — Progress indicator during export ("Rendering frame 45 of 300...")
- [ ] 8.7 — Download button appears when export is complete

**Test after milestone 8:** Export the 10-second animation from milestone 6 as a 9:16 MP4 at 720p. Download it. Play it. It should look exactly like your reference video style.

### Milestone 9: Save, Projects, and Branding (Target: Week 15)
- [ ] 9.1 — Save project to Supabase. User's map state saved as JSON.
- [ ] 9.2 — Load project. User can come back and continue editing.
- [ ] 9.3 — Projects dashboard. User sees all their saved projects.
- [ ] 9.4 — Branding panel. Upload channel logo, set primary and secondary colors.
- [ ] 9.5 — Duplicate project
- [ ] 9.6 — Delete project

### Milestone 10: Payments and Launch (Target: Week 16)
- [ ] 10.1 — Stripe connected. Creator ($12/month) and Pro ($29/month) plans configured.
- [ ] 10.2 — Paywall at export step for free tier users (720p free, prompt to upgrade for 1080p)
- [ ] 10.3 — Subscription management (user can upgrade, downgrade, cancel)
- [ ] 10.4 — Add remaining 7 templates
- [ ] 10.5 — Beta invites sent to 10 waitlist creators
- [ ] 10.6 — Feedback collected and top 5 issues fixed
- [ ] 10.7 — Public launch. Waitlist opens. Product Hunt submission. Demo video posted.

---

## 12. Rules for Building With AI (Non-Negotiable)

These are the rules that will prevent the same failure as the last build.

**Rule 1:** Paste this PRD (the relevant milestone section) as context at the start of every AI coding session. Do not assume the AI remembers anything from the last session.

**Rule 2:** One step at a time. Never ask the AI to build more than one step in a single session. "Build step 3.1 only. Do not touch any other file."

**Rule 3:** Name the files the AI is allowed to touch. "You may only modify `app/components/MapEditor.tsx`. Do not touch any other file."

**Rule 4:** Git commit after every working step. Commands: `git add . && git commit -m "step 3.1 working" && git push`. No exceptions.

**Rule 5:** When something breaks beyond repair, run `git reset --hard HEAD~1` to go back to the last working state. Do not let the AI keep patching broken code.

**Rule 6:** Test in your browser before moving to the next step. If the feature is not working visually, do not move on.

**Rule 7:** When reporting a bug to the AI, paste the exact error message from the browser console (press F12, click Console tab, copy the red error text). Do not describe the error in your own words. Give the AI the exact text.

---

## 13. What Is NOT in v1

These features are explicitly postponed. Do not add them during v1 build. They are v2 and v3.

- Historical border data (Carthage in 218 BC, Roman Empire at peak, Mongol Empire, etc.) — v2
- Script upload with auto-map generation — v2
- Server-side video export (faster export) — v2 when revenue covers Render costs
- 3D camera fly-through (real terrain 3D) — v3
- Mobile app — v3
- Real-time collaboration — v3
- Voiceover/audio import — v3
- Animated marching army icons — v2
- Custom template upload from reference image — not buildable with current AI

---

## 14. Definition of Done for v1

MapLore v1 is done and ready to launch when a history YouTuber can:

1. Sign up in under 60 seconds
2. Pick a template and region
3. Build a 15-second animated map with highlights, labels, and camera movement
4. Export it as a 9:16 MP4 at 720p (free) or 1080p (paid)
5. Complete the entire workflow in under 30 minutes on their first try
6. Without reading any documentation or watching any tutorial

If any of those 6 conditions fail with a real user, it is not done.

---

**End of PRD v1.1 — MapLore**
