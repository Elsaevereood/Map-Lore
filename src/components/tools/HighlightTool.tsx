'use client';

import { useEffect, useCallback } from 'react';
import { useMapStore } from '@/stores/useMapStore';
import type { HighlightElement } from '@/stores/useMapStore';

/**
 * HighlightTool — Logic-only component (renders null).
 *
 * When the "highlight" tool is active, clicking a country on the map
 * toggles its highlight state.  The component also keeps the MapLibre
 * 'countries-fill' paint expression in sync with the highlight store.
 */
export default function HighlightTool() {
  const mapInstance = useMapStore((s) => s.mapInstance);
  const activeTool = useMapStore((s) => s.activeTool);
  const highlightedCountries = useMapStore((s) => s.highlightedCountries);
  const selectedColor = useMapStore((s) => s.selectedColor);

  const highlightCountry = useMapStore((s) => s.highlightCountry);
  const unhighlightCountry = useMapStore((s) => s.unhighlightCountry);
  const addElement = useMapStore((s) => s.addElement);
  const removeElement = useMapStore((s) => s.removeElement);
  const selectElement = useMapStore((s) => s.selectElement);
  const generateId = useMapStore((s) => s.generateId);
  const elements = useMapStore((s) => s.elements);

  /* ── Click handler: toggle highlight on country ── */
  const handleClick = useCallback(
    (e: maplibregl.MapMouseEvent & { point: maplibregl.PointLike }) => {
      if (!mapInstance) return;

      const features = mapInstance.queryRenderedFeatures(e.point, {
        layers: ['countries-fill'],
      });
      if (!features.length) return;

      const feature = features[0];
      const countryCode: string | undefined =
        feature.properties?.ISO_A3 ??
        feature.properties?.iso_a3 ??
        feature.properties?.ADM0_A3;
      const countryName: string =
        feature.properties?.NAME ??
        feature.properties?.name ??
        feature.properties?.ADMIN ??
        'Unknown';

      if (!countryCode) return;

      /* Toggle logic */
      if (highlightedCountries[countryCode]) {
        /* Already highlighted → remove */
        unhighlightCountry(countryCode);

        /* Remove corresponding element from the store */
        const existing = elements.find(
          (el) =>
            el.type === 'highlight' &&
            (el as HighlightElement).countryCode === countryCode,
        );
        if (existing) {
          removeElement(existing.id);
        }
      } else {
        /* Not highlighted → add */
        const opacity = 0.7;
        highlightCountry(countryCode, selectedColor, opacity);

        const id = generateId('hl');
        const hlElement: HighlightElement = {
          id,
          type: 'highlight',
          name: countryName,
          visible: true,
          locked: false,
          opacity: 1,
          zIndex: 1,
          createdAt: Date.now(),
          countryCode,
          countryName,
          fillColor: selectedColor,
          fillOpacity: opacity,
          borderColor: '#ffffff',
          borderWidth: 1,
          borderStyle: 'solid',
          dropShadow: false,
          blendMode: 'normal',
          featureId: countryCode,
        };

        addElement(hlElement);
        selectElement(id);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mapInstance, highlightedCountries, selectedColor, elements],
  );

  /* ── Attach / detach click handler ── */
  useEffect(() => {
    if (!mapInstance || activeTool !== 'highlight') return;

    mapInstance.getCanvas().style.cursor = 'pointer';
    mapInstance.on('click', handleClick);

    return () => {
      mapInstance.off('click', handleClick);
      mapInstance.getCanvas().style.cursor = '';
    };
  }, [mapInstance, activeTool, handleClick]);

  /* ── Sync paint expression when highlights change ── */
  useEffect(() => {
    if (!mapInstance) return;

    /* Ensure the layer exists before trying to update paint */
    try {
      mapInstance.getLayer('countries-fill');
    } catch {
      return;
    }
    if (!mapInstance.getLayer('countries-fill')) return;

    const codes = Object.keys(highlightedCountries);

    if (codes.length === 0) {
      /* No highlights → transparent fill */
      mapInstance.setPaintProperty('countries-fill', 'fill-color', 'rgba(0,0,0,0)');
      mapInstance.setPaintProperty('countries-fill', 'fill-opacity', 0);
      return;
    }

    /* Build a match expression:
       ["match", ["get","ISO_A3"], "USA","#c2652a", "FRA","#3498db", … , "rgba(0,0,0,0)"] */
    const matchExpr: unknown[] = ['match', ['get', 'ISO_A3']];
    let maxOpacity = 0;

    for (const code of codes) {
      const data = highlightedCountries[code];
      matchExpr.push(code, data.color);
      if (data.opacity > maxOpacity) maxOpacity = data.opacity;
    }
    matchExpr.push('rgba(0,0,0,0)'); // fallback

    mapInstance.setPaintProperty('countries-fill', 'fill-color', matchExpr);

    /* Build per-country opacity expression */
    const opacityExpr: unknown[] = ['match', ['get', 'ISO_A3']];
    for (const code of codes) {
      opacityExpr.push(code, highlightedCountries[code].opacity);
    }
    opacityExpr.push(0);

    mapInstance.setPaintProperty('countries-fill', 'fill-opacity', opacityExpr);

    /* Border (outline) */
    if (mapInstance.getLayer('countries-outline')) {
      const borderColorExpr: unknown[] = ['match', ['get', 'ISO_A3']];
      const borderWidthExpr: unknown[] = ['match', ['get', 'ISO_A3']];

      for (const code of codes) {
        const d = highlightedCountries[code];
        borderColorExpr.push(code, d.borderColor);
        borderWidthExpr.push(code, d.borderWidth);
      }
      borderColorExpr.push('rgba(0,0,0,0)');
      borderWidthExpr.push(0);

      mapInstance.setPaintProperty('countries-outline', 'line-color', borderColorExpr);
      mapInstance.setPaintProperty('countries-outline', 'line-width', borderWidthExpr);

      /* Dash array for dashed/dotted */
      // MapLibre doesn't support data-driven line-dasharray,
      // so we use the most common style among highlights
      const styles = codes.map((c) => highlightedCountries[c].borderStyle);
      const mode = styles.sort(
        (a, b) =>
          styles.filter((v) => v === b).length -
          styles.filter((v) => v === a).length,
      )[0];
      if (mode === 'dashed') {
        mapInstance.setPaintProperty('countries-outline', 'line-dasharray', [4, 3]);
      } else if (mode === 'dotted') {
        mapInstance.setPaintProperty('countries-outline', 'line-dasharray', [1, 2]);
      } else {
        mapInstance.setPaintProperty('countries-outline', 'line-dasharray', [1, 0]);
      }
    }
  }, [mapInstance, highlightedCountries]);

  /* ── Hover cursor when tool is active ── */
  useEffect(() => {
    if (!mapInstance || activeTool !== 'highlight') return;

    const onMouseEnter = () => {
      mapInstance.getCanvas().style.cursor = 'pointer';
    };
    const onMouseLeave = () => {
      mapInstance.getCanvas().style.cursor = activeTool === 'highlight' ? 'crosshair' : '';
    };

    mapInstance.on('mouseenter', 'countries-fill', onMouseEnter);
    mapInstance.on('mouseleave', 'countries-fill', onMouseLeave);

    return () => {
      mapInstance.off('mouseenter', 'countries-fill', onMouseEnter);
      mapInstance.off('mouseleave', 'countries-fill', onMouseLeave);
    };
  }, [mapInstance, activeTool]);

  return null; // Logic-only component — renders nothing
}
