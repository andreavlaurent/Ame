import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Task } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  User as UserIcon, 
  Target, 
  Clock, 
  CheckCircle, 
  BookOpen,
  FileCheck,
  Shield,
  Award
} from "lucide-react";

import PersonalProgress from "../components/agent/PersonalProgress";
import MyTasks from "../components/agent/MyTasks";
import OnboardingSteps from "../components/agent/OnboardingSteps";

export default function AgentDashboard() {
  const [currentUser, setCurrentUser] = useState(null);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      const tasks = await Task.filter({ assigned_to: user.id });
      setMyTasks(tasks);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTaskStats = () => {
    const total = myTasks.length;
    const completed = myTasks.filter(t => t.status === 'completed').length;
    const inProgress = myTasks.filter(t => t.status === 'in_progress').length;
    const pending = myTasks.filter(t => t.status === 'todo').length;
    
    return { total, completed, inProgress, pending };
  };

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const taskStats = getTaskStats();
  const progressPercentage = currentUser?.onboarding_progress || 0;

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
            <p className="text-gray-600 mt-2">
              Welcome, {currentUser?.first_name}. Track your onboarding progress here.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge 
              variant="outline" 
              className={`${
                currentUser?.onboarding_status === 'completed' 
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : currentUser?.onboarding_status === 'in_progress'
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-gray-50 text-gray-700 border-gray-200'
              }`}
            >
              {currentUser?.onboarding_status?.replace('_', ' ') || 'Not Started'}
            </Badge>
          </div>
        </div>

        {/* Progress Overview */}
        <Card className="mb-8 border-0 shadow-lg bg-gradient-to-r from-blue-500 to-green-500 text-white">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Onboarding Progress</h2>
                <p className="text-blue-100 mb-4">
                  You're {progressPercentage}% complete with your licensing journey
                </p>
                <Progress 
                  value={progressPercentage} 
                  className="w-80 bg-blue-400/30"
                />
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold mb-2">{Math.round(progressPercentage)}%</div>
                <p className="text-blue-100">Complete</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Task Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-blue-100">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Total Tasks</CardTitle>
                <Target className="w-5 h-5 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{taskStats.total}</div>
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
              <div className="text-2xl font-bold text-gray-900">{taskStats.completed}</div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-r from-orange-50 to-orange-100">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">In Progress</CardTitle>
                <Clock className="w-5 h-5 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{taskStats.inProgress}</div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-r from-gray-50 to-gray-100">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Pending</CardTitle>
                <BookOpen className="w-5 h-5 text-gray-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{taskStats.pending}</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <OnboardingSteps currentUser={currentUser} />
            <MyTasks tasks={myTasks} onRefresh={loadDashboardData} />
          </div>

          <div className="space-y-8">
            <PersonalProgress currentUser={currentUser} />
          </div>
        </div>
      </div>
    </div>
  );
}