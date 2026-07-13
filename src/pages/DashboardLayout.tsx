import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { useTrajectory } from '@/contexts/TrajectoryContext';
import { Menu} from 'lucide-react';
import MapViewer from '@/components/MapViewer';
import ProgressBar from '@/components/ProgressBar';

export default function DashboardLayout(): React.JSX.Element {
  const { currentStep, mapHtml } = useTrajectory();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-900">
      <div className="absolute inset-0 z-0">
        {mapHtml ? (
          <MapViewer mapHtml={mapHtml} />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400">
            Awaiting data import...
          </div>
        )}
      </div>

      <div 
        className={`absolute top-24 z-30 transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-4' : '-translate-x-[26rem]'
        }`}
      >
        <div className="w-96 max-h-[calc(100vh-100px)] overflow-y-auto rounded-xl shadow-2xl backdrop-blur-md bg-white/95 border border-white/20 flex flex-col">
          
          <div className="flex items-center justify-between p-3 border-b border-slate-200 bg-white/50 rounded-t-xl sticky top-0 z-10">
             <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)} className="hover:bg-slate-200">
               <Menu className="h-5 w-5 text-slate-700" />
             </Button>
             <span className="font-bold text-slate-800 text-sm tracking-wide mr-2 uppercase">Dashboard</span>
          </div>

          <div className="bg-white/50">
             <ProgressBar currentStep={currentStep} totalSteps={5} />
          </div>
    
          <div className="p-3">
            <Outlet /> 
          </div>
        </div>
      </div>

      {!isSidebarOpen && (
        <Button
          variant="secondary"
          size="icon"
          className="absolute left-4 top-24 z-20 shadow-lg bg-white/95 hover:bg-slate-100 transition-all border border-slate-200"
          onClick={() => setIsSidebarOpen(true)}
        >
          <Menu className="h-5 w-5 text-slate-700" />
        </Button>
      )}

    </div>
  );
}