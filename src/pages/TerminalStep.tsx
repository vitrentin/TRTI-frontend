import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { useTrajectory } from '@/contexts/TrajectoryContext';
import StepNavigation from '@/components/StepNavigation';

export default function TerminalStep(): React.JSX.Element {
  const navigate = useNavigate();
  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { currentStep, setCurrentStep, updateMap, terminals, setTerminals, pickingFor, setPickingFor, setTotalTrips, medoidStats,setMedoidStats } = useTrajectory();
  
  const [extracting, setExtracting] = useState<boolean>(false);

  const handleInputChange = (terminal: 'A' | 'B', field: 'Lat' | 'Lon', value: string): void => {
    const newCoords = { ...terminals };
    if (terminal === 'A') {
      if (field === 'Lat') newCoords.aLat = value;
      else newCoords.aLon = value;
    } else {
      if (field === 'Lat') newCoords.bLat = value;
      else newCoords.bLon = value;
    }
    setTerminals(newCoords);
  };

  const handleFindMedoid = async (): Promise<void> => {
    setExtracting(true);
    const url: string = `http://localhost:8000/api/process/extract-medoid?term_a_lat=${terminals.aLat}&term_a_lon=${terminals.aLon}&term_b_lat=${terminals.bLat}&term_b_lon=${terminals.bLon}`;
    try {
        const res: Response = await fetch(url, { method: "POST" });
        if (res.ok) {
          const data = await res.json();
          
          setTotalTrips(data.total_trips_extracted);
          setMedoidStats({
              outbound: data.outbound_points,
              inbound: data.inbound_points,
              complete: data.outbound_points + data.inbound_points,
              spikes: 0 
          });
          
          setCurrentStep(3);
          await updateMap(4, terminals); 
          navigate("/step/3");
        } else {
          const errorData = await res.json();
          alert(`Extraction Error: ${errorData.detail}`);
        }
    } catch (e) {
        console.error("Failed to extract medoid route.", e);
    } finally {
        setExtracting(false);
    }
  };

  const isFormComplete: boolean = Boolean(terminals.aLat && terminals.aLon && terminals.bLat && terminals.bLon);

  return (
    <Card>
      <CardHeader><CardTitle>2. Manual Terminals</CardTitle></CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2 p-3 bg-green-50 border border-green-200 rounded-md">
            <Label className="text-green-800 font-semibold">Terminal A (Start)</Label>
            <div className="flex space-x-2">
                <Input placeholder="Lat" value={terminals.aLat} onChange={e => handleInputChange('A', 'Lat', e.target.value)}/>
                <Input placeholder="Lon" value={terminals.aLon} onChange={e => handleInputChange('A', 'Lon', e.target.value)}/>
            </div>
            <Button 
                variant={pickingFor === 'A' ? "default" : "outline"} 
                className="w-full text-xs" 
                onClick={() => setPickingFor(pickingFor === 'A' ? null : 'A')}
            >
                {pickingFor === 'A' ? "Click on the map..." : "Pick on Map"}
            </Button>
        </div>

        <div className="space-y-2 p-3 bg-red-50 border border-red-200 rounded-md">
            <Label className="text-red-800 font-semibold">Terminal B (End)</Label>
            <div className="flex space-x-2">
                <Input placeholder="Lat" value={terminals.bLat} onChange={e => handleInputChange('B', 'Lat', e.target.value)}/>
                <Input placeholder="Lon" value={terminals.bLon} onChange={e => handleInputChange('B', 'Lon', e.target.value)}/>
            </div>
            <Button 
                variant={pickingFor === 'B' ? "default" : "outline"} 
                className="w-full text-xs" 
                onClick={() => setPickingFor(pickingFor === 'B' ? null : 'B')}
            >
                {pickingFor === 'B' ? "Click on the map..." : "Pick on Map"}
            </Button>
        </div>
        
        <Button 
            className="w-full bg-slate-900 hover:bg-slate-800 text-white" 
            onClick={handleFindMedoid} 
            disabled={!isFormComplete || extracting}
        >
            {extracting ? "Extracting Routes..." : "Find Representative Route"}
        </Button>
      </CardContent>
      <CardFooter>
        <StepNavigation prevPath="/step/1" />
      </CardFooter>
    </Card>
  );
}