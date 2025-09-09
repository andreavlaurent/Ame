
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Task } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  Users, 
  UserCheck, 
  UserX, 
  Target, 
  TrendingUp,
  Settings,
  BarChart3,
  Activity,
  UserPlus
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import AdminStats from "../components/admin/AdminStats";
import UserManagement from "../components/admin/UserManagement";
import SystemOverview from "../components/admin/SystemOverview";
import ActivityLog from "../components/admin/ActivityLog";

export default function AdminDashboard() {
  const [allUsers, setAllUsers] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      const users = await User.list();
      setAllUsers(users);
      
      const tasks = await Task.list();
      setAllTasks(tasks);
    } catch (error) {
      console.error("Error loading admin data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getSystemStats = () => {
    const totalUsers = allUsers.length;
    const managers = allUsers.filter(u => u.leadership_level).length;
    const agents = allUsers.filter(u => u.role === 'user' && !u.leadership_level).length;
    const admins = allUsers.filter(u => u.role === 'admin').length;
    const completedOnboarding = allUsers.filter(u => u.onboarding_status === 'completed').length;
    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter(t => t.status === 'completed').length;
    const avgProgress = allUsers.reduce((sum, u) => sum + (u.onboarding_progress || 0), 0) / (totalUsers || 1);
    
    return { 
      totalUsers, 
      managers, 
      agents, 
      admins, 
      completedOnboarding, 
      totalTasks, 
      completedTasks, 
      avgProgress 
    };
  };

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

  const stats = getSystemStats();

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-2">
              System overview and user management
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link to={createPageUrl("AddManager")}>
              <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
                <UserPlus className="w-4 h-4" />
                Add Manager
              </Button>
            </Link>
            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
              <Shield className="w-3 h-3 mr-1" />
              Administrator
            </Badge>
          </div>
        </div>

        {/* System Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-blue-100">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Total Users</CardTitle>
                <Users className="w-5 h-5 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats.totalUsers}</div>
              <div className="flex gap-2 mt-2 text-xs">
                <span className="text-blue-600">{stats.managers} Managers</span>
                <span className="text-green-600">{stats.agents} Agents</span>
                <span className="text-red-600">{stats.admins} Admins</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-r from-green-50 to-green-100">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Onboarding</CardTitle>
                <UserCheck className="w-5 h-5 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats.completedOnboarding}</div>
              <p className="text-sm text-gray-600 mt-1">Completed</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-r from-purple-50 to-purple-100">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Tasks</CardTitle>
                <Target className="w-5 h-5 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stats.totalTasks}</div>
              <p className="text-sm text-gray-600 mt-1">
                {stats.completedTasks} completed
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-r from-orange-50 to-orange-100">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Avg Progress</CardTitle>
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{Math.round(stats.avgProgress)}%</div>
              <p className="text-sm text-gray-600 mt-1">System wide</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Admin Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <UserManagement users={allUsers} onRefresh={loadAdminData} />
            <SystemOverview stats={stats} users={allUsers} />
          </div>

          <div className="space-y-8">
            <AdminStats stats={stats} />
            <ActivityLog users={allUsers} tasks={allTasks} />
          </div>
        </div>
      </div>
    </div>
  );
}
