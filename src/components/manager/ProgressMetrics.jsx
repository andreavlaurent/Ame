import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Calendar, Award } from "lucide-react";

export default function ProgressMetrics({ teamMembers }) {
  const getProgressDistribution = () => {
    const ranges = [
      { label: '0-25%', min: 0, max: 25, count: 0, color: 'bg-red-500' },
      { label: '26-50%', min: 26, max: 50, count: 0, color: 'bg-orange-500' },
      { label: '51-75%', min: 51, max: 75, count: 0, color: 'bg-yellow-500' },
      { label: '76-100%', min: 76, max: 100, count: 0, color: 'bg-green-500' }
    ];

    teamMembers.forEach(member => {
      const progress = member.onboarding_progress || 0;
      const range = ranges.find(r => progress >= r.min && progress <= r.max);
      if (range) range.count++;
    });

    return ranges;
  };

  const getTopPerformers = () => {
    return teamMembers
      .filter(member => member.onboarding_progress > 50)
      .sort((a, b) => (b.onboarding_progress || 0) - (a.onboarding_progress || 0))
      .slice(0, 3);
  };

  const progressDistribution = getProgressDistribution();
  const topPerformers = getTopPerformers();

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="w-5 h-5 text-green-600" />
            Progress Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {progressDistribution.map((range, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${range.color}`}></div>
                <span className="text-sm font-medium">{range.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">{range.count}</span>
                <Users className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Award className="w-5 h-5 text-blue-600" />
            Top Performers
          </CardTitle>
        </CardHeader>
        <CardContent>
          {topPerformers.length > 0 ? (
            <div className="space-y-3">
              {topPerformers.map((performer, index) => (
                <div key={performer.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-center w-6 h-6 bg-gradient-to-r from-blue-500 to-green-500 rounded-full text-white text-xs font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">
                      {performer.first_name} {performer.last_name}
                    </p>
                    <Progress 
                      value={performer.onboarding_progress || 0} 
                      className="h-2 mt-1" 
                    />
                  </div>
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    {Math.round(performer.onboarding_progress || 0)}%
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Award className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">No high performers yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}