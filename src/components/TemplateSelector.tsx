'use client';

import React from 'react';
import { useMap } from '@/stores/useMap';
import { mapTemplates as templates } from '@/data/templates';
import { regionPresets } from '@/data/regions';

export default function TemplateSelector() {
  const { setEditorPhase, setSelectedTemplate, setSelectedRegion, setCamera } = useMap();
  const [step, setStep] = React.useState<'template' | 'region'>('template');
  const [selectedTempId, setSelectedTempId] = React.useState<string | null>(null);

  const handleTemplateSelect = (id: string) => {
    setSelectedTempId(id);
    setSelectedTemplate(id);
    setStep('region');
  };

  const handleRegionSelect = (regionId: string) => {
    const region = regionPresets.find(r => r.id === regionId);
    if (region) {
      setSelectedRegion(regionId);
      setCamera({
        center: region.center,
        zoom: region.zoom,
        bearing: region.bearing || 0,
        pitch: region.pitch || 0,
      });
      setEditorPhase('editing');
    }
  };

  return (
    <div className="fixed inset-0 bg-[var(--bg-primary)] z-50 overflow-y-auto flex flex-col items-center py-16 px-8 animate-fade-in">
      <div className="w-full max-w-6xl space-y-12">
        
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-bold tracking-tight text-[var(--text-primary)]">MapLore</h1>
          <p className="text-xl text-[var(--text-secondary)] font-medium">Cinematic animated history maps in minutes</p>
        </div>

        {step === 'template' && (
          <div className="space-y-6 animate-slide-up">
            <h2 className="text-2xl font-semibold text-center mb-8">Select a Template</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {templates.map(template => (
                <div 
                  key={template.id}
                  onClick={() => handleTemplateSelect(template.id)}
                  className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl overflow-hidden cursor-pointer transition-all hover:scale-105 hover:border-[var(--accent)] hover:shadow-[0_0_20px_rgba(194,101,42,0.2)] group"
                >
                  <div 
                    className="h-32 w-full"
                    style={{ backgroundColor: template.oceanColor }}
                  >
                    <div className="w-full h-full opacity-50 bg-gradient-to-tr from-black/20 to-transparent" />
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="font-bold text-[var(--text-primary)]" style={{ fontFamily: template.fontFamily }}>{template.name}</h3>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{template.description}</p>
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity mt-4 w-full py-2 bg-[var(--accent)] text-white text-sm font-semibold rounded-md">
                      Use Template
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 'region' && (
          <div className="space-y-6 animate-slide-up">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-center flex-1">Select Starting Region</h2>
              <button onClick={() => setStep('template')} className="text-sm text-[var(--text-secondary)] hover:text-white absolute">
                ← Back
              </button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 pt-8">
              {regionPresets.map(region => (
                <button
                  key={region.id}
                  onClick={() => handleRegionSelect(region.id)}
                  className="py-4 px-6 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg font-medium text-[var(--text-primary)] hover:bg-[var(--accent)] hover:text-white transition-colors"
                >
                  {region.name}
                </button>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
