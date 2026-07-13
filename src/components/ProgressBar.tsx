import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTrajectory } from '@/contexts/TrajectoryContext';

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function ProgressBar({ currentStep, totalSteps }: ProgressBarProps): React.JSX.Element {
  const navigate = useNavigate();
  const { setCurrentStep } = useTrajectory();
  
  const steps: string[] = [
    'Import', 'Terminals', 'Medoid', 'RDP', 'OSRM Match'
  ];

  const handleNavigate = (targetStep: number): void => {
    if (targetStep <= currentStep) {
        setCurrentStep(targetStep);
        navigate(`/step/${targetStep}`);
    }
  };

  return (
    <div className="grid grid-cols-3 gap-y-4 gap-x-2 p-4 border-b border-slate-200/50 bg-white/50 rounded-t-xl">
      {steps.map((stepName, idx) => {
        const stepNum: number = idx + 1;
        const isActive: boolean = currentStep === stepNum;
        const isPast: boolean = currentStep > stepNum;
        
        let styleClass: string = 'text-slate-400 cursor-not-allowed opacity-50';
        let circleClass: string = 'bg-slate-200 text-slate-500';

        if (isActive) {
            styleClass = 'text-blue-700 font-bold';
            circleClass = 'bg-blue-600 text-white shadow-md shadow-blue-500/30';
        } else if (isPast) {
            styleClass = 'text-slate-700 font-medium cursor-pointer hover:text-blue-600 transition-colors';
            circleClass = 'bg-slate-800 text-white';
        }

        return (
          <div 
            key={idx} 
            className={`flex flex-col items-center justify-start space-y-1 text-center transition-all ${styleClass}`}
            onClick={() => handleNavigate(stepNum)}
          >
            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all ${circleClass}`}>
                {stepNum}
            </div>
            <span className="text-[9px] uppercase tracking-wider leading-tight">
                {stepName}
            </span>
          </div>
        );
      })}
    </div>
  );
}