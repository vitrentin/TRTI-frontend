import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTrajectory } from '@/contexts/TrajectoryContext';
import StepNavigation from '@/components/StepNavigation';

export default function MedoidStep(): React.JSX.Element {
  const { terminals, updateMap, totalTrips, medoidStats } = useTrajectory();

  const handleEditTerminals = (): void => {
    updateMap(2, terminals);
  };

  return (
    <Card>
      <CardHeader><CardTitle>3. Medoid Route Evaluation</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-md">
            <p className="text-sm text-emerald-800 font-medium">
                Representative route successfully extracted from spatial corridors.
            </p>
        </div>

        {medoidStats && (
            <div className="p-3 bg-slate-100 rounded-md border border-slate-200 text-sm space-y-2">
                <p className="font-semibold text-slate-700">Layer Statistics:</p>
                
                <div className="flex justify-between">
                    <span className="text-slate-500">Raw Trips Extracted:</span>
                    <span className="font-medium">{totalTrips} trips</span>
                </div>
                
                <div className="border-t border-slate-200 my-2"></div>
                
                <div className="flex justify-between">
                    <span className="text-slate-500">Outbound Nodes:</span>
                    <span className="font-medium text-blue-600">{medoidStats.outbound.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-slate-500">Inbound Nodes:</span>
                    <span className="font-medium text-purple-600">{medoidStats.inbound.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 mt-1 pt-1">
                    <span className="text-slate-500 font-semibold">Complete Route Nodes:</span>
                    <span className="font-bold text-emerald-600">{medoidStats.complete.toLocaleString()}</span>
                </div>
            </div>
        )}
      </CardContent>
      <CardFooter className="flex-col space-y-2">
        <StepNavigation nextPath="/step/4" />
        <Button variant="ghost" className="w-full mt-2" onClick={handleEditTerminals}>
            Edit Terminals
        </Button>
      </CardFooter>
    </Card>
  );
}