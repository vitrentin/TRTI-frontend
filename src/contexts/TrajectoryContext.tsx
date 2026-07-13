import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export interface MedoidStats {
  outbound: number;
  inbound: number;
  complete: number;
  spikes: number;
}

// Interfaces for strict typing
interface DataSample {
  message: string;
  total_rows: number;
  removed_rows?: number;
  columns: string[];
  sample: Record<string, string | number | null>[];
}

interface Terminals {
  aLat: string;
  aLon: string;
  bLat: string;
  bLon: string;
}

interface TrajectoryContextData {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  mapHtml: string;
  setMapHtml: (html: string) => void;
  dataSample: DataSample | null;
  setDataSample: (data: DataSample | null) => void;
  terminals: Terminals;
  setTerminals: React.Dispatch<React.SetStateAction<Terminals>>;
  pickingFor: 'A' | 'B' | null;
  setPickingFor: (val: 'A' | 'B' | null) => void;
  isMapUpdating: boolean;
  updateMap: (step: number, coords: Terminals) => Promise<void>;
  totalTrips: number;
  setTotalTrips: (total: number) => void;
  medoidStats: MedoidStats | null;
  setMedoidStats: React.Dispatch<React.SetStateAction<MedoidStats | null>>;
}

const TrajectoryContext = createContext<TrajectoryContextData | undefined>(undefined);

export function TrajectoryProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [mapHtml, setMapHtml] = useState<string>("");
  const [dataSample, setDataSample] = useState<DataSample | null>(null);
  
  const [terminals, setTerminals] = useState<Terminals>({
    aLat: "", aLon: "", bLat: "", bLon: ""
  });
  const [pickingFor, setPickingFor] = useState<'A' | 'B' | null>(null);
  const [isMapUpdating, setIsMapUpdating] = useState<boolean>(false);
  const [totalTrips, setTotalTrips] = useState<number>(0);
  const [medoidStats, setMedoidStats] = useState<MedoidStats | null>(null);

  useEffect(() => {
    const handleMapMessage = (event: MessageEvent): void => {
      if (event.data && event.data.type === 'map_click') {
        if (pickingFor) {
          setTerminals((prev) => {
            const newCoords = { ...prev };
            if (pickingFor === 'A') {
              newCoords.aLat = event.data.lat.toFixed(6);
              newCoords.aLon = event.data.lng.toFixed(6);
            } else {
              newCoords.bLat = event.data.lat.toFixed(6);
              newCoords.bLon = event.data.lng.toFixed(6);
            }
            return newCoords;
          });
          
          // Stop picking after the click is registered
          setPickingFor(null);
        }
      }
    };

    window.addEventListener("message", handleMapMessage);
    return () => {
      window.removeEventListener("message", handleMapMessage);
    };
  }, [pickingFor]);

  const updateMap = async (step: number, coords: Terminals): Promise<void> => {
    setIsMapUpdating(true);
    try {
      let url: string = "http://localhost:8000/api/map/raw?";
      
      if (step >= 4) {
        url = `http://localhost:8000/api/map/medoid?current_step=${step}`; 
      } else {
        if (coords.aLat && coords.aLon) url += `term_a_lat=${coords.aLat}&term_a_lon=${coords.aLon}&`;
        if (coords.bLat && coords.bLon) url += `term_b_lat=${coords.bLat}&term_b_lon=${coords.bLon}&`;
      }
      
      const res: Response = await fetch(url);
      const html: string = await res.text();
      setMapHtml(html);
    } catch (error) {
      console.error("Map rendering failed:", error);
    } finally {
      setIsMapUpdating(false);
    }
  };

  return (
    <TrajectoryContext.Provider 
      value={{ 
        currentStep, setCurrentStep, 
        mapHtml, setMapHtml, 
        dataSample, setDataSample,
        terminals, setTerminals,
        pickingFor, setPickingFor,
        isMapUpdating,
        updateMap,
        totalTrips, setTotalTrips,
        medoidStats, setMedoidStats
      }}
    >
      {children}
    </TrajectoryContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTrajectory(): TrajectoryContextData {
  const context = useContext(TrajectoryContext);
  if (!context) throw new Error('useTrajectory must be used within a TrajectoryProvider');
  return context;
}