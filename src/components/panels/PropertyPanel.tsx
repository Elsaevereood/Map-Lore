'use client';

import React from 'react';
import { useMap } from '@/stores/useMap';
import { Palette, Type, ArrowRight, Trash2, Eye, EyeOff, X } from 'lucide-react';
import type { AnyMapElement } from '@/types/map.types';

export default function PropertyPanel() {
  const { 
    elements, 
    selectedElementIds, 
    updateElement, 
    removeElement,
    deselectAll
  } = useMap();

  const selectedElement = selectedElementIds.length === 1 
    ? elements.find((e: AnyMapElement) => e.id === selectedElementIds[0]) 
    : null;

  if (!selectedElement) {
    return (
      <div className="property-panel empty">
        <p>Select an element to edit properties.</p>
      </div>
    );
  }

  const handleUpdate = (updates: Partial<AnyMapElement>) => {
    updateElement(selectedElement.id, updates);
  };

  const renderHighlightProps = (element: any) => (
    <>
      <div className="prop-group">
        <label>Country</label>
        <div className="input read-only">{element.countryName}</div>
      </div>
      <div className="prop-group">
        <label>Fill Color</label>
        <input 
          type="color" 
          value={element.fillColor} 
          onChange={(e) => handleUpdate({ fillColor: e.target.value })}
        />
      </div>
      <div className="prop-group">
        <label>Opacity</label>
        <input 
          type="range" 
          min="0" max="1" step="0.1" 
          value={element.fillOpacity} 
          onChange={(e) => handleUpdate({ fillOpacity: parseFloat(e.target.value) })}
        />
      </div>
    </>
  );

  const renderLabelProps = (element: any) => (
    <>
      <div className="prop-group">
        <label>Text</label>
        <input 
          type="text" 
          className="input"
          value={element.text} 
          onChange={(e) => handleUpdate({ text: e.target.value })}
        />
      </div>
      <div className="prop-group">
        <label>Color</label>
        <input 
          type="color" 
          value={element.color} 
          onChange={(e) => handleUpdate({ color: e.target.value })}
        />
      </div>
      <div className="prop-group">
        <label>Size</label>
        <input 
          type="number" 
          className="input"
          value={element.fontSize} 
          onChange={(e) => handleUpdate({ fontSize: parseInt(e.target.value) })}
        />
      </div>
    </>
  );

  return (
    <div className="property-panel p-4 bg-[var(--bg-tertiary)] border-l border-[var(--border)] h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold capitalize flex items-center gap-2">
          {selectedElement.type === 'highlight' && <Palette size={18} />}
          {selectedElement.type === 'label' && <Type size={18} />}
          {selectedElement.type === 'arrow' && <ArrowRight size={18} />}
          {selectedElement.type} Properties
        </h2>
        <button onClick={deselectAll} className="btn-icon">
          <X size={18} />
        </button>
      </div>

      <div className="space-y-4">
        {selectedElement.type === 'highlight' && renderHighlightProps(selectedElement)}
        {selectedElement.type === 'label' && renderLabelProps(selectedElement)}
        {/* Add arrow/polygon props later */}

        <div className="pt-4 mt-4 border-t border-[var(--border)]">
          <button 
            className="btn-primary w-full flex items-center justify-center gap-2 bg-[var(--error)] hover:bg-red-600 transition-colors"
            onClick={() => removeElement(selectedElement.id)}
          >
            <Trash2 size={16} /> Delete Element
          </button>
        </div>
      </div>
    </div>
  );
}
