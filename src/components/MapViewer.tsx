import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Loader2 } from "lucide-react";
import { useTrajectory } from '@/contexts/TrajectoryContext';

interface MapViewerProps {
  mapHtml: string;
}

const MapViewer = React.memo(({ mapHtml }: MapViewerProps): React.JSX.Element => {
  const { isMapUpdating, terminals } = useTrajectory();
  const [iframeLoading, setIframeLoading] = useState<boolean>(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setIframeLoading(true);
  }, [mapHtml]);

  const enhancedMapHtml: string = useMemo(() => {
    if (!mapHtml) return "";
    const injectionScript: string = `
      <script>
        window.addEventListener('message', function(event) {
            if (event.data.type === 'update_terminals') {
                var mapKey = Object.keys(window).find(k => k.startsWith('map_'));
                if (!mapKey) return;
                var map = window[mapKey];

                if (window.dynamicMarkerA) map.removeLayer(window.dynamicMarkerA);
                if (window.dynamicMarkerB) map.removeLayer(window.dynamicMarkerB);

                var iconA = L.divIcon({
                    className: 'custom-terminal-icon',
                    html: "<div style='background-color:#16a34a; border:3px solid white; border-radius:50%; width:32px; height:32px; display:flex; align-items:center; justify-content:center; color:white; font-size:16px; font-weight:bold; box-shadow: 0 4px 6px rgba(0,0,0,0.4);'>A</div>",
                    iconSize: [32, 32],
                    iconAnchor: [16, 16]
                });

                var iconB = L.divIcon({
                    className: 'custom-terminal-icon',
                    html: "<div style='background-color:#dc2626; border:3px solid white; border-radius:50%; width:32px; height:32px; display:flex; align-items:center; justify-content:center; color:white; font-size:16px; font-weight:bold; box-shadow: 0 4px 6px rgba(0,0,0,0.4);'>B</div>",
                    iconSize: [32, 32],
                    iconAnchor: [16, 16]
                });

                if (event.data.aLat && event.data.aLon) {
                    window.dynamicMarkerA = L.marker([event.data.aLat, event.data.aLon], {icon: iconA})
                        .addTo(map).bindPopup('Terminal A (Start)');
                }
                
                if (event.data.bLat && event.data.bLon) {
                    window.dynamicMarkerB = L.marker([event.data.bLat, event.data.bLon], {icon: iconB})
                        .addTo(map).bindPopup('Terminal B (End)');
                }
            }
        });
      </script>
    `;
    return mapHtml.replace('</body>', injectionScript + '</body>');
  }, [mapHtml]);

  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow && !iframeLoading) {
      iframeRef.current.contentWindow.postMessage({
        type: 'update_terminals',
        aLat: terminals.aLat,
        aLon: terminals.aLon,
        bLat: terminals.bLat,
        bLon: terminals.bLon
      }, '*');
    }
  }, [terminals, iframeLoading]);

  const showLoading: boolean = isMapUpdating || iframeLoading;

  return (
    <div className="absolute inset-0 w-full h-full bg-slate-900">
      {showLoading && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-sm transition-all duration-300">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
          <span className="text-base font-semibold text-white tracking-wide shadow-sm">
            Rendering map layers...
          </span>
        </div>
      )}
      
      {mapHtml && (
        <iframe 
          ref={iframeRef}
          srcDoc={enhancedMapHtml} 
          className="w-full h-full border-none absolute inset-0 z-10" 
          onLoad={() => setIframeLoading(false)}
          title="Trajectory Fullscreen Map"
        />
      )}
    </div>
  );
});

MapViewer.displayName = "MapViewer";
export default MapViewer;