'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useMap } from '@/stores/useMap';

// Dynamically import components to avoid SSR issues with MapLibre
const MapCanvas = dynamic(() => import('@/components/MapCanvas'), { ssr: false });
const EditorLayout = dynamic(() => import('@/components/layout/EditorLayout'), { ssr: false });
const ToolPanel = dynamic(() => import('@/components/panels/ToolPanel'), { ssr: false });
const PropertyPanel = dynamic(() => import('@/components/panels/PropertyPanel'), { ssr: false });
const Timeline = dynamic(() => import('@/components/timeline/Timeline'), { ssr: false });
const TemplateSelector = dynamic(() => import('@/components/TemplateSelector'), { ssr: false });
const CommandInput = dynamic(() => import('@/components/ai/CommandInput'), { ssr: false });

// Tools logic components
const HighlightTool = dynamic(() => import('@/components/tools/HighlightTool'), { ssr: false });
const LabelTool = dynamic(() => import('@/components/tools/LabelTool'), { ssr: false });
const ArrowTool = dynamic(() => import('@/components/tools/ArrowTool'), { ssr: false });
const PolygonTool = dynamic(() => import('@/components/tools/PolygonTool'), { ssr: false });
const IconTool = dynamic(() => import('@/components/tools/IconTool'), { ssr: false });
const EffectsTool = dynamic(() => import('@/components/tools/EffectsTool'), { ssr: false });

export default function Home() {
  const { editorPhase } = useMap();

  return (
    <>
      {editorPhase === 'template-select' && <TemplateSelector />}
      
      {editorPhase === 'editing' && (
        <EditorLayout
          toolPanel={<ToolPanel />}
          propertyPanel={<PropertyPanel />}
          timeline={<Timeline />}
          canvas={
            <>
              <MapCanvas />
              {/* Tool logic hooks */}
              <HighlightTool />
              <LabelTool />
              <ArrowTool />
              <PolygonTool />
              <IconTool />
              <EffectsTool />
            </>
          }
          aiPanel={<CommandInput />}
        />
      )}
    </>
  );
}
