import React from 'react';
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useTrajectory } from "@/contexts/TrajectoryContext";
import { ArrowRight, ArrowLeft } from "lucide-react";

interface StepNavigationProps {
  nextPath?: string;
  prevPath?: string;
  onNext?: () => void;
  nextLabel?: string;
  isNextDisabled?: boolean;
}

export default function StepNavigation({ 
  nextPath, 
  prevPath, 
  onNext, 
  nextLabel = "Proceed", 
  isNextDisabled = false 
}: StepNavigationProps): React.JSX.Element {
  const navigate = useNavigate();
  const { setCurrentStep, currentStep } = useTrajectory();

  const handleNext = (): void => {
    if (onNext) onNext();
    if (nextPath) {
      setCurrentStep(currentStep + 1);
      navigate(nextPath);
    }
  };

  const handlePrev = (): void => {
    if (prevPath) {
      setCurrentStep(currentStep - 1);
      navigate(prevPath);
    }
  };

  return (
    <div className="flex w-full space-x-3 mt-2 pt-4 border-t border-slate-100">
      {prevPath && (
        <Button 
          variant="outline" 
          className="flex-1 bg-white hover:bg-slate-50 border-slate-200 text-slate-600" 
          onClick={handlePrev}
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
      )}
      {nextPath && (
        <Button 
          variant="default" 
          className="flex-1 bg-slate-900 hover:bg-slate-800 text-white shadow-md transition-all" 
          onClick={handleNext} 
          disabled={isNextDisabled}
        >
          {nextLabel} <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      )}
    </div>
  );
}