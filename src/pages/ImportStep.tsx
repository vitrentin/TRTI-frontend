import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { useTrajectory } from '@/contexts/TrajectoryContext';

export default function ImportStep(): React.JSX.Element {
  const navigate = useNavigate();
  const { setDataSample, updateMap, terminals, setCurrentStep } = useTrajectory();
  
  const [file, setFile] = useState<File | null>(null);
  const [availableRoutes, setAvailableRoutes] = useState<string[]>([]);
  const [availableVehicles, setAvailableVehicles] = useState<string[]>([]);
  const [targetRoute, setTargetRoute] = useState<string>("");
  const [targetVehicle, setTargetVehicle] = useState<string>("");
  const [inspecting, setInspecting] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);

  const isParquet: boolean = file?.name.toLowerCase().endsWith('.parquet') ?? false;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    if (e.target.files && e.target.files[0]) {
      const f: File = e.target.files[0];
      setFile(f);
      
      if (f.name.toLowerCase().endsWith('.parquet')) {
        setInspecting(true);
        const fd = new FormData(); 
        fd.append("file", f);
        try {
          const res: Response = await fetch("http://localhost:8000/api/inspect", { method: "POST", body: fd });
          if (res.ok) {
            const data = await res.json();
            setAvailableRoutes(data.routes); 
            setAvailableVehicles(data.vehicles);
          }
        } catch (error) {
          console.error("Inspection failed", error);
        } finally {
          setInspecting(false);
        }
      }
    }
  };

  const handleUpload = async (): Promise<void> => {
    if (!file) return;
    setUploading(true);
    
    const fd = new FormData(); 
    fd.append("file", file);
    if (targetRoute) fd.append("target_route", targetRoute);
    if (targetVehicle) fd.append("target_vehicle", targetVehicle);
    
    try {
      const res: Response = await fetch("http://localhost:8000/api/upload", { method: "POST", body: fd });
      if (res.ok) {
        const data = await res.json();
        setDataSample(data);
        setCurrentStep(2);
        await updateMap(2, terminals);
        navigate("/step/2");
      }
    } catch (error) {
      console.error("Upload failed", error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle>1. Data Import</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <Input type="file" accept=".csv,.parquet,.gz" onChange={handleFileChange} />
        
        {inspecting && (
           <p className="text-sm text-blue-600 animate-pulse">Inspecting Parquet metadata...</p>
        )}

        {isParquet && !inspecting && (
          <div className="p-4 bg-slate-100 rounded space-y-4 border border-slate-200">
              <div className="space-y-2">
                  <Label className="text-xs font-semibold">Target Route</Label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" 
                    onChange={e => setTargetRoute(e.target.value)}
                  >
                    <option value="">-- All --</option>
                    {availableRoutes.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
              </div>
              <div className="space-y-2">
                  <Label className="text-xs font-semibold">Target Vehicle</Label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" 
                    onChange={e => setTargetVehicle(e.target.value)}
                  >
                    <option value="">-- All --</option>
                    {availableVehicles.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
              </div>
          </div>
        )}

        <Button className="w-full" onClick={handleUpload} disabled={!file || uploading || inspecting}>
          {uploading ? "Importing Data..." : "Load Data"}
        </Button>
      </CardContent>
    </Card>
  );
}