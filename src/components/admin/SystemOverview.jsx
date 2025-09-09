import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Activity, Database, Settings, AlertTriangle } from "lucide-react";

export default function SystemOverview({ stats, users }) {
  const getSystemHealth = () => {
    const onboardingRate = stats.totalUsers > 0 ? (stats.completedOnboarding / stats.totalUsers) * 100 : 0;
    const taskRate = stats.totalTasks > 0 ? (stats.completedTasks / stats.totalTasks) * 100 : 0;
    
    if (onboardingRate >= 80 && taskRate >= 80) return { status: 'Excellent', color: 'text-green-600', bg: 'bg-green-50' };
    if (onboardingRate >= 60 && taskRate >= 60) return { status: 'Good', color: 'text-blue-600', bg: 'bg-blue-50' };
    if (onboardingRate >= 40 && taskRate >= 40) return { status: 'Fair', color: 'text-yellow-600', bg: 'bg-yellow-50' };
    return { status: 'Needs Attention', color: 'text-red-600', bg: 'bg-red-50' };
  };

  const getRecentActivity = () => {
    const recentUsers = users
      .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
      .slice(0, 5);
    
    return recentUsers;
  };

  const systemHealth = getSystemHealth();
  const recentActivity = getRecentActivity();

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Activity className="w-6 h-6 text-purple-600" />
          System Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* System Health */}
        <div className={`p-4 rounded-lg ${systemHealth.bg} border border-opacity-30`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-gray-900">System Health</h3>
            <Badge variant="outline" className={`${systemHealth.color} border-current`}>
              {systemHealth.status}
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600 mb-1">Onboarding Progress</p>
              <div className="flex items-center gap-2">
                <Progress 
                  value={stats.totalUsers > 0 ? (stats.completedOnboarding / stats.totalUsers) * 100 : 0} 
                  className="flex-1 h-2" 
                />
                <span className="text-xs font-medium">
                  {Math.round(stats.totalUsers > 0 ? (stats.completedOnboarding / stats.totalUsers) * 100 : 0)}%
                </span>
              </div>
            </div>
            <div>
              <p className="text-gray-600 mb-1">Task Completion</p>
              <div className="flex items-center gap-2">
                <Progress 
                  value={stats.totalTasks > 0 ? (stats.completedTasks / stats.totalTasks) * 100 : 0} 
                  className="flex-1 h-2" 
                />
                <span className="text-xs font-medium">
                  {Math.round(stats.totalTasks > 0 ? (stats.completedTasks / stats.totalTasks) * 100 : 0)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.managers}</div>
            <p className="text-xs text-blue-700">Managers</p>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats.agents}</div>
            <p className="text-xs text-green-700">Agents</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{stats.admins}</div>
            <p className="text-xs text-purple-700">Admins</p>
          </div>
        </div>

        {/* System Resources */}
        <div className="space-y-3">
          <h3 className="font-medium text-gray-900 flex items-center gap-2">
            <Database className="w-4 h-4" />
            System Resources
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Database Load</span>
              <Badge variant="outline" className="bg-green-50 text-green-700">
                Normal
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Active Sessions</span>
              <span className="font-medium">{stats.totalUsers}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Storage Used</span>
              <span className="font-medium">12.5 GB</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}