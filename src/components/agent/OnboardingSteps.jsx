import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, Circle, Clock, BookOpen, FileCheck, Shield, Award } from "lucide-react";

const ONBOARDING_STEPS = [
  {
    id: 1,
    title: 'Complete Profile Setup',
    description: 'Fill out your personal information and state licensing requirements',
    icon: FileCheck,
    category: 'Setup'
  },
  {
    id: 2,
    title: 'Complete Training Modules',
    description: 'Complete all required insurance training courses',
    icon: BookOpen,
    category: 'Training'
  },
  {
    id: 3,
    title: 'Pass Compliance Review',
    description: 'Complete compliance assessment and background verification',
    icon: Shield,
    category: 'Compliance'
  },
  {
    id: 4,
    title: 'Final Certification',
    description: 'Complete final assessment and receive your agent certification',
    icon: Award,
    category: 'Certification'
  }
];

export default function OnboardingSteps({ currentUser }) {
  const progressPercentage = currentUser?.onboarding_progress || 0;
  
  const getStepStatus = (stepId) => {
    const stepProgress = (stepId / ONBOARDING_STEPS.length) * 100;
    if (progressPercentage >= stepProgress) {
      return 'completed';
    } else if (progressPercentage >= stepProgress - 25) {
      return 'in_progress';
    }
    return 'pending';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'in_progress':
        return <Clock className="w-5 h-5 text-blue-600" />;
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      completed: 'bg-green-50 text-green-700 border-green-200',
      in_progress: 'bg-blue-50 text-blue-700 border-blue-200',
      pending: 'bg-gray-50 text-gray-700 border-gray-200'
    };
    
    return (
      <Badge variant="outline" className={styles[status]}>
        {status === 'in_progress' ? 'Current' : status}
      </Badge>
    );
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl">Onboarding Steps</CardTitle>
        <p className="text-gray-600">Track your progress through the licensing process</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {ONBOARDING_STEPS.map((step) => {
            const status = getStepStatus(step.id);
            const StepIcon = step.icon;
            
            return (
              <div
                key={step.id}
                className={`relative flex items-start gap-4 p-4 rounded-lg border transition-all ${
                  status === 'completed' 
                    ? 'bg-green-50 border-green-200' 
                    : status === 'in_progress'
                    ? 'bg-blue-50 border-blue-200'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex-shrink-0 mt-1">
                  {getStatusIcon(status)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <StepIcon className="w-4 h-4 text-gray-600" />
                        <h3 className="font-medium text-gray-900">{step.title}</h3>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{step.description}</p>
                      <Badge variant="secondary" className="text-xs">
                        {step.category}
                      </Badge>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2">
                      {getStatusBadge(status)}
                      {status === 'in_progress' && (
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                          Continue
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}