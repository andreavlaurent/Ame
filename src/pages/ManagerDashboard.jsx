import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Task } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Users, Target, Clock, CheckCircle, TrendingUp } from "lucide-react";

import TeamOverview from "../components/manager/TeamOverview";
import TaskBoard from "../components/shared/TaskBoard";
import ProgressMetrics from "../components/manager/ProgressMetrics";

export default function ManagerDashboard() {
  const [teamMembers, setTeamMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      // Load team members managed by this user
      const team = await User.filter({ manager_id: user.id });
      setTeamMembers(team);
      
      // Load tasks for the team
      const allTasks = await Task.list();
      const teamTasks = allTasks.filter(task => 
        task.assigned_to === user.id || 
        team.some(member => member.id === task.assigned_to)
      );
      setTasks(teamTasks);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTeamStats = () => {
    const totalTeam = teamMembers.length;
    const completedOnboarding = teamMembers.filter(m => m.onboarding_status === 'completed').length;
    const inProgress = teamMembers.filter(m => m.onboarding_status === 'in_progress').length;
    const avgProgress = teamMembers.reduce((sum, m) => sum + (m.onboarding_progress || 0), 0) / (totalTeam || 1);
    
    return { totalTeam, completedOnboarding, inProgress, avgProgress };
  };

  const stats = getTeamStats();

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manager Dashboard</h1>
            <p className="text-gray-600 mt-2">
              Welcome back, {currentUser?.first_name}. Here's your team's progress.
            </p>
          </div>
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            {currentUser?.leadership_level} Level
          </Badge>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-blue-100">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Total Team</CardTitle>
                <Users className="w-5 h-5 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats.totalTeam}</div>
              <p className="text-sm text-gray-600 mt-1">Active agents</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-r from-green-50 to-green-100">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Completed</CardTitle>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats.completedOnboarding}</div>
              <p className="text-sm text-gray-600 mt-1">Onboarding done</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-r from-yellow-50 to-orange-100">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">In Progress</CardTitle>
                <Clock className="w-5 h-5 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats.inProgress}</div>
              <p className="text-sm text-gray-600 mt-1">Currently onboarding</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-r from-purple-50 to-purple-100">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Avg Progress</CardTitle>
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{Math.round(stats.avgProgress)}%</div>
              <Progress value={stats.avgProgress} className="mt-2" />
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <TeamOverview teamMembers={teamMembers} onRefresh={loadDashboardData} />
            <TaskBoard tasks={tasks} onRefresh={loadDashboardData} currentUser={currentUser} />
          </div>

          <div className="space-y-8">
            <ProgressMetrics teamMembers={teamMembers} />
          </div>
        </div>
      </div>
    </div>
  );
}