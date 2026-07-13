import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTrajectory } from '@/contexts/TrajectoryContext';
import StepNavigation from '@/components/StepNavigation';

/**
 * Component for the OSRM road alignment step.
 * Allows users to configure map matching parameters, execute the algorithm, 
 * and download the results in HTML and CSV formats.
 */
export default function OsrmStep(): React.JSX.Element {
  const { updateMap, terminals } = useTrajectory();
  
  const [searchRadius, setSearchRadius] = useState<number>(30);
  const [batchSize, setBatchSize] = useState<number>(80);
  const [matching, setMatching] = useState<boolean>(false);
  const [stats, setStats] = useState<{points: number, streets: number, url: string} | null>(null);

  /**
   * Triggers the backend OSRM map-matching process and updates local component state 
   * with the returned infrastructural statistics.
   */
  const handleOsrmMatch = async (): Promise<void> => {
    setMatching(true);
    try {
        const res: Response = await fetch(`http://localhost:8000/api/process/osrm-match?search_radius=${searchRadius}&batch_size=${batchSize}`, { method: "POST" });
        if (res.ok) {
            const data = await res.json();
            
            setStats({
                points: data.high_fidelity_points,
                streets: data.structured_streets_count,
                url: data.endpoint_target
            });
            await updateMap(8, terminals); 
        } else {
            const err = await res.json();
            alert(`OSRM Error: ${err.detail}`);
        }
    } finally {
        setMatching(false);
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle>5. OSRM Road Alignment</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-slate-700 font-medium">Map trajectory to real geographic road network.</p>
        
        <div className="space-y-2 pt-2">
            <Label>OSRM Search Radius (meters)</Label>
            <Input type="number" step="1" value={searchRadius} onChange={e => setSearchRadius(parseInt(e.target.value))} />
        </div>
        <div className="space-y-2 pt-2">
            <Label>API Batch Size (points per request)</Label>
            <Input type="number" step="1" value={batchSize} onChange={e => setBatchSize(parseInt(e.target.value))} />
        </div>

        <div className="pt-2">
            <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={handleOsrmMatch} disabled={matching}>
                {matching ? "Matching Grid..." : "Execute OSRM Match"}
            </Button>
        </div>

        {stats && (
            <div className="mt-4 p-3 bg-slate-100 rounded-md border border-slate-200 text-sm space-y-2">
                <p className="font-semibold text-slate-700">Alignment Results:</p>
                <div className="flex justify-between">
                    <span className="text-slate-500">Server URL:</span>
                    <code className="text-blue-600 text-xs">{stats.url}</code>
                </div>
                <div className="flex justify-between">
                    <span className="text-slate-500">High-fidelity Map Points:</span>
                    <span className="font-medium text-blue-600">{stats.points}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 mt-1 pt-1 pb-2">
                    <span className="text-slate-500 font-semibold">Structured Streets:</span>
                    <span className="font-bold text-emerald-600">{stats.streets}</span>
                </div>
                
                {/* Download Actions Section */}
                <div className="flex flex-col gap-2 pt-2">
                    <a 
                        href="http://localhost:8000/api/map/download?current_step=8" 
                        download
                        className="w-full flex items-center justify-center h-10 px-4 py-2 bg-slate-800 text-white rounded-md hover:bg-slate-700 font-medium text-sm transition-colors"
                    >
                        Download Simulation Map (HTML)
                    </a>
                    
                    <a 
                        href="http://localhost:8000/api/export/csv" 
                        download
                        className="w-full flex items-center justify-center h-10 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium text-sm transition-colors"
                    >
                        Download Heatmap Data (CSV)
                    </a>
                </div>
            </div>
        )}
      </CardContent>
      <CardFooter>
        <StepNavigation prevPath="/step/4" />
      </CardFooter>
    </Card>
  );
}