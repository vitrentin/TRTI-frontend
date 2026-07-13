import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTrajectory } from '@/contexts/TrajectoryContext';
import StepNavigation from '@/components/StepNavigation';

export default function RdpStep(): React.JSX.Element {
  const { updateMap, terminals } = useTrajectory();
  
  const [epsilonM, setEpsilonM] = useState<number>(1.0);
  const [downsampling, setDownsampling] = useState<boolean>(false);
  const [refining, setRefining] = useState<boolean>(false);
  const [stats, setStats] = useState<{original: number, final: number} | null>(null);

  const handleRdpDownsample = async (): Promise<void> => {
    setDownsampling(true);
    try {
        const res: Response = await fetch(`http://localhost:8000/api/process/rdp-downsample?epsilon_m=${epsilonM}`, { method: "POST" });
        if (res.ok) {
            const data = await res.json();
            
            setStats({ 
                original: data.original_nodes, 
                final: data.compressed_nodes 
            });
            // 7 is the exact integer data.py expects to render the RDP Simpl layer
            await updateMap(7, terminals); 
        } else {
            const err = await res.json();
            alert(`Error: ${err.detail}`);
        }
    } finally {
        setDownsampling(false);
    }
  };

  const handleResetRDP = async (): Promise<void> => {
    setRefining(true);
    try {
        const res: Response = await fetch("http://localhost:8000/api/process/reset-rdp", { method: "POST" });
        if (res.ok) {
            setStats(null);
            // Rollback visual layer to Orig Medoid
            await updateMap(4, terminals);
        }
    } finally { setRefining(false); }
  };

  return (
    <Card>
      <CardHeader><CardTitle>4. RDP Simplification</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-emerald-700 font-medium">Trajectory compression and topology optimized.</p>
        
        <div className="space-y-2 pt-2">
            <Label>Spatial Tolerance (Epsilon - meters)</Label>
            <Input type="number" step="0.1" value={epsilonM} onChange={e => setEpsilonM(parseFloat(e.target.value))} />
        </div>

        <div className="flex space-x-2 pt-2">
            <Button className="flex-1" onClick={handleRdpDownsample} disabled={downsampling}>
                {downsampling ? "Downsampling..." : "Apply RDP"}
            </Button>

            <Button className="flex-1" variant="outline" onClick={handleResetRDP} disabled={refining}>Reset</Button>
        </div>

        {stats && (
            <div className="mt-4 p-3 bg-slate-100 rounded-md border border-slate-200 text-sm space-y-2">
                <p className="font-semibold text-slate-700">Simplification Results:</p>
                <div className="flex justify-between">
                    <span className="text-slate-500">Input Nodes:</span>
                    <span className="font-medium">{stats.original}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-slate-500">Simplified Nodes:</span>
                    <span className="font-medium text-emerald-600">{stats.final}</span>
                </div>
            </div>
        )}
      </CardContent>
      <CardFooter>
        <StepNavigation nextPath="/step/5" prevPath="/step/3" nextLabel="Proceed to OSRM" />
      </CardFooter>
    </Card>
  );
}