
import React from 'react';
import { Port } from '../types';

interface WorldMapPanelProps {
  ports: Port[];
  currentPortId: string | null;
  onPortClick: (port: Port) => void; 
}

const WorldMapPanel: React.FC<WorldMapPanelProps> = ({ ports, currentPortId, onPortClick }) => {
  if (!ports || ports.length === 0) {
    return (
      <div className="p-3 bg-gradient-to-br from-slate-800 to-slate-850 border border-amber-700 rounded-lg shadow-xl shadow-amber-900/30">
        <h2 className="text-xl font-bold text-amber-400 mb-3 border-b border-amber-600 pb-1">세계 지도</h2>
        <p className="text-slate-400">항구 정보를 불러올 수 없습니다.</p>
      </div>
    );
  }

  const padding = 20; // Increased padding for larger ports

  const allX = ports.map(p => p.x);
  const allY = ports.map(p => p.y);

  const dataMinX = Math.min(...allX);
  const dataMaxX = Math.max(...allX);
  const dataMinY = Math.min(...allY);
  const dataMaxY = Math.max(...allY);

  const viewMinX = dataMinX - padding;
  const viewMaxX = dataMaxX + padding;
  const viewMinY = -dataMaxY - padding; 
  const viewMaxY = -dataMinY + padding; 

  const viewWidth = viewMaxX - viewMinX;
  const viewHeight = viewMaxY - viewMinY; 

  const viewBox = `${viewMinX} ${viewMinY} ${viewWidth} ${viewHeight}`;

  const basePortRadius = Math.min(viewWidth, viewHeight) * 0.0144; 
  const currentPortHighlightRadius = basePortRadius * 1.8; 
  const investmentRadiusFactor = 0.05; 

  return (
    <div className="p-3 bg-gradient-to-br from-slate-800 to-slate-850 border border-amber-700 rounded-lg shadow-xl shadow-amber-900/30">
      <h2 className="text-xl font-bold text-amber-400 mb-3 border-b border-amber-600 pb-1">세계 지도</h2>
      <div className="aspect-[4/3] bg-slate-700 rounded overflow-hidden cursor-default">
        <svg 
          width="100%" 
          height="100%" 
          viewBox={viewBox} 
          preserveAspectRatio="xMidYMid meet"
          aria-label="세계 지도"
          role="img"
        >
          {ports.map(port => {
            const isCurrent = port.id === currentPortId;
            let fillColor = 'fill-slate-500'; 
            let strokeColor = 'stroke-slate-400';
            let r;
            let opacity = "opacity-60"; 

            if (isCurrent) {
              fillColor = 'fill-yellow-300';
              strokeColor = 'stroke-yellow-500';
              r = currentPortHighlightRadius;
              opacity = "opacity-100";
            } else if (port.isDiscovered) {
              fillColor = 'fill-amber-400';
              strokeColor = 'stroke-amber-600';
              r = basePortRadius * (1 + Math.min(port.investmentLevel, 5) * investmentRadiusFactor);
              opacity = "opacity-90";
            } else { // Undiscovered
              fillColor = 'fill-slate-400'; // Changed from fill-slate-500
              strokeColor = 'stroke-slate-300'; // Changed from stroke-slate-400
              r = basePortRadius; 
              opacity = "opacity-80"; // Changed from opacity-70
            }
            
            if (r < 0.5) r = 0.5; 

            return (
              <circle
                key={port.id}
                cx={port.x}
                cy={-port.y} 
                r={r}
                className={`${fillColor} ${strokeColor} ${opacity} stroke-[0.5px] md:stroke-[1px] cursor-pointer`}
                onClick={() => onPortClick(port)}
                style={{ vectorEffect: "non-scaling-stroke" }} 
                aria-label={port.name}
                tabIndex={0} 
                onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') onPortClick(port);}}
              />
            );
          })}
        </svg>
      </div>
       <p className="text-xs text-slate-400 mt-2 text-center">지도 위의 항구를 클릭하면 정보를 볼 수 있습니다.</p>
    </div>
  );
};

export default WorldMapPanel;
