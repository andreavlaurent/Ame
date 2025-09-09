import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Target, Calendar, CheckCircle, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function PersonalProgress({ currentUser }) {
  const progressPercentage = currentUser?.onboarding_progress || 0;
  const status = currentUser?.onboarding_status || 'not_started';

  const getStatusInfo = () => {
    switch (status) {
      case 'completed':
        return {
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          message: 'Congratulations! You have completed your onboarding.'
        };
      case 'in_progress':
        return {
          icon: Target,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          message: 'You are making great progress on your onboarding journey.'
        };
      default:
        return {
          icon: AlertCircle,
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          message: 'Ready to start your onboarding journey? Let\'s get started!'
        };
    }
  };

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Target className="w-5 h-5 text-blue-600" />
            My Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className="mb-4">
              <div className="text-4xl font-bold text-gray-900 mb-2">
                {Math.round(progressPercentage)}%
              </div>
              <Progress value={progressPercentage} className="h-3" />
            </div>
            <Badge 
              variant="outline" 
              className={`${statusInfo.bgColor} ${statusInfo.color} ${statusInfo.borderColor}`}
            >
              {status.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>

          <div className={`p-4 rounded-lg ${statusInfo.bgColor} ${statusInfo.borderColor} border`}>
            <div className="flex items-start gap-3">
              <StatusIcon className={`w-5 h-5 ${statusInfo.color} mt-0.5`} />
              <p className={`text-sm ${statusInfo.color}`}>
                {statusInfo.message}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="w-5 h-5 text-purple-600" />
            Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div>
                <p className="text-sm font-medium">Account Created</p>
                <p className="text-xs text-gray-600">
                  {format(new Date(currentUser?.created_date), 'MMM d, yyyy')}
                </p>
              </div>
            </div>
            
            {status !== 'not_started' && (
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <div>
                  <p className="text-sm font-medium">Onboarding Started</p>
                  <p className="text-xs text-gray-600">In progress</p>
                </div>
              </div>
            )}

            {status === 'completed' && (
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <div>
                  <p className="text-sm font-medium">Onboarding Completed</p>
                  <p className="text-xs text-gray-600">Ready for licensing</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}