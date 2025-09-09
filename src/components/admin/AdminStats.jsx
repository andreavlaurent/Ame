import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BarChart3, TrendingUp, AlertTriangle } from "lucide-react";

export default function AdminStats({ stats }) {
  const getOnboardingRate = () => {
    if (stats.totalUsers === 0) return 0;
    return Math.round((stats.completedOnboarding / stats.totalUsers) * 100);
  };

  const getTaskCompletionRate = () => {
    if (stats.totalTasks === 0) return 0;
    return Math.round((stats.completedTasks / stats.totalTasks) * 100);
  };

  const onboardingRate = getOnboardingRate();
  const taskCompletionRate = getTaskCompletionRate();

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            System Metrics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Onboarding Rate</span>
              <span className="text-sm font-bold text-gray-900">{onboardingRate}%</span>
            </div>
            <Progress value={onboardingRate} className="h-2" />
            <p className="text-xs text-gray-500 mt-1">
              {stats.completedOnboarding} of {stats.totalUsers} users completed
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Task Completion</span>
              <span className="text-sm font-bold text-gray-900">{taskCompletionRate}%</span>
            </div>
            <Progress value={taskCompletionRate} className="h-2" />
            <p className="text-xs text-gray-500 mt-1">
              {stats.completedTasks} of {stats.totalTasks} tasks done
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">System Health</span>
              <Badge variant="outline" className="bg-green-50 text-green-700">
                Good
              </Badge>
            </div>
            <div className="space-y-2 text-xs text-gray-600">
              <div className="flex items-center justify-between">
                <span>Active Users</span>
                <span>{stats.totalUsers}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>System Load</span>
                <span className="text-green-600">Normal</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="w-5 h-5 text-green-600" />
            Performance Trends
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div>
                <p className="font-medium text-green-900">User Growth</p>
                <p className="text-xs text-green-700">+15% this month</p>
              </div>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>

            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div>
                <p className="font-medium text-blue-900">Task Creation</p>
                <p className="text-xs text-blue-700">+8% this week</p>
              </div>
              <BarChart3 className="w-5 h-5 text-blue-600" />
            </div>

            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div>
                <p className="font-medium text-yellow-900">Attention Needed</p>
                <p className="text-xs text-yellow-700">3 inactive users</p>
              </div>
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}