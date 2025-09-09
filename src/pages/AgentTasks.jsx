import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Task } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, User as UserIcon, CheckCircle, Clock, AlertCircle, Calendar, Flag, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

const PRIORITY_COLORS = {
  'low': 'bg-gray-100 text-gray-800',
  'medium': 'bg-yellow-100 text-yellow-800',
  'high': 'bg-red-100 text-red-800'
};

const CATEGORY_COLORS = {
  'state_licensing': 'bg-blue-100 text-blue-800',
  'appointment_paperwork': 'bg-purple-100 text-purple-800',
  'onboarding_training': 'bg-green-100 text-green-800',
  'system_setup': 'bg-orange-100 text-orange-800',
  'compliance_review': 'bg-red-100 text-red-800',
};

const CATEGORY_LABELS = {
  'state_licensing': 'State Licensing',
  'appointment_paperwork': 'Appointment Paperwork',
  'onboarding_training': 'Onboarding Training',
  'system_setup': 'System Setup',
  'compliance_review': 'Compliance Review',
};

export default function AgentTasks() {
  const navigate = useNavigate();
  const [agent, setAgent] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAgentTasks();
  }, []);

  const loadAgentTasks = async () => {
    try {
      // Get agent ID from URL params
      const urlParams = new URLSearchParams(window.location.search);
      const agentId = urlParams.get('agentId');
      
      if (agentId) {
        const [agentData, agentTasks] = await Promise.all([
          User.filter({ id: agentId }),
          Task.filter({ assigned_to: agentId })
        ]);
        setAgent(agentData[0]);
        setTasks(agentTasks);
      }
    } catch (error) {
      console.error("Error loading agent tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await Task.update(taskId, { status: newStatus });
      loadAgentTasks();
    } catch (error) {
      console.error("Error updating task status:", error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'in_progress':
        return <Clock className="w-4 h-4 text-blue-600" />;
      case 'review':
        return <AlertCircle className="w-4 h-4 text-yellow-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const progressPercentage = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse h-48 bg-gray-200 rounded-lg"></div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <UserIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Agent Not Found</h3>
          <p className="text-gray-600">The requested agent could not be found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {agent.first_name} {agent.last_name}'s Tasks
            </h1>
            <p className="text-gray-600 mt-2">Track and manage agent onboarding progress</p>
          </div>
        </div>

        {/* Agent Overview Card */}
        <Card className="mb-8 border-0 shadow-lg bg-gradient-to-r from-blue-500 to-green-500 text-white">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">
                    {agent.first_name?.[0]}{agent.last_name?.[0]}
                  </span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    {agent.first_name} {agent.last_name}
                  </h2>
                  <p className="text-blue-100 mb-2">{agent.email}</p>
                  {agent.resident_state_license && (
                    <p className="text-blue-100">License: {agent.resident_state_license}</p>
                  )}
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-4xl font-bold mb-2">{progressPercentage}%</div>
                <p className="text-blue-100 mb-4">Task Completion</p>
                <Progress 
                  value={progressPercentage} 
                  className="w-80 bg-blue-400/30"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Pending Tasks */}
            {pendingTasks.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-blue-600" />
                    Pending Tasks ({pendingTasks.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {pendingTasks.map((task) => (
                      <div key={task.id} className="bg-gray-50 rounded-lg p-4 border">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3 flex-1">
                            {getStatusIcon(task.status)}
                            <div className="flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-medium text-gray-900 mb-1">{task.title}</h4>
                                {task.url_link && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => window.open(task.url_link, '_blank')}
                                    className="h-6 w-6"
                                  >
                                    <ExternalLink className="w-3 h-3 text-blue-600" />
                                  </Button>
                                )}
                              </div>
                              
                              {task.description && (
                                <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                              )}
                              
                              <div className="flex flex-wrap gap-2 mb-3">
                                <Badge 
                                  variant="secondary" 
                                  className={`text-xs ${PRIORITY_COLORS[task.priority]} border-0`}
                                >
                                  <Flag className="w-3 h-3 mr-1" />
                                  {task.priority}
                                </Badge>
                                <Badge 
                                  variant="secondary" 
                                  className={`text-xs ${CATEGORY_COLORS[task.category]} border-0`}
                                >
                                  {CATEGORY_LABELS[task.category]}
                                </Badge>
                                {task.due_date && (
                                  <Badge variant="outline" className="text-xs">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    Due {format(new Date(task.due_date), 'MMM d')}
                                  </Badge>
                                )}
                              </div>
                              
                              <div className="flex gap-2">
                                {task.status === 'todo' && (
                                  <Button
                                    size="sm"
                                    onClick={() => handleStatusChange(task.id, 'in_progress')}
                                    className="bg-blue-600 hover:bg-blue-700"
                                  >
                                    Start Task
                                  </Button>
                                )}
                                {task.status === 'in_progress' && (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={() => handleStatusChange(task.id, 'review')}
                                      className="bg-yellow-600 hover:bg-yellow-700"
                                    >
                                      Submit for Review
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleStatusChange(task.id, 'completed')}
                                    >
                                      Mark Complete
                                    </Button>
                                  </>
                                )}
                                {task.status === 'review' && (
                                  <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                                    Under Review
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Completed Tasks */}
            {completedTasks.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    Completed Tasks ({completedTasks.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {completedTasks.slice(0, 5).map((task) => (
                      <div key={task.id} className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium text-gray-900">{task.title}</h4>
                              {task.url_link && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => window.open(task.url_link, '_blank')}
                                  className="h-5 w-5"
                                >
                                  <ExternalLink className="w-3 h-3 text-green-600" />
                                </Button>
                              )}
                            </div>
                            <p className="text-xs text-gray-600 mt-1">
                              Completed on {format(new Date(task.updated_date), 'MMM d, yyyy')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                    {completedTasks.length > 5 && (
                      <p className="text-sm text-gray-500 text-center mt-2">
                        +{completedTasks.length - 5} more completed tasks
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {tasks.length === 0 && (
              <Card className="border-0 shadow-lg">
                <CardContent className="text-center py-12">
                  <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Tasks Yet</h3>
                  <p className="text-gray-600">This agent hasn't been assigned any tasks yet.</p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            {/* Progress Summary */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg">Progress Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Tasks</span>
                  <span className="font-medium">{tasks.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Completed</span>
                  <span className="font-medium text-green-600">{completedTasks.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">In Progress</span>
                  <span className="font-medium text-blue-600">{tasks.filter(t => t.status === 'in_progress').length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Under Review</span>
                  <span className="font-medium text-yellow-600">{tasks.filter(t => t.status === 'review').length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Pending</span>
                  <span className="font-medium text-gray-600">{tasks.filter(t => t.status === 'todo').length}</span>
                </div>
              </CardContent>
            </Card>

            {/* Agent Info */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg">Agent Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-medium">{agent.first_name} {agent.last_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium">{agent.email}</p>
                </div>
                {agent.resident_state_license && (
                  <div>
                    <p className="text-sm text-gray-600">State License</p>
                    <p className="font-medium">{agent.resident_state_license}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <Badge 
                    variant="outline" 
                    className={
                      agent.onboarding_status === 'completed' 
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : agent.onboarding_status === 'in_progress'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-gray-50 text-gray-700 border-gray-200'
                    }
                  >
                    {agent.onboarding_status?.replace('_', ' ') || 'Not Started'}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-2">Onboarding Progress</p>
                  <Progress value={agent.onboarding_progress || 0} className="mb-1" />
                  <p className="text-xs text-gray-500">{Math.round(agent.onboarding_progress || 0)}% Complete</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}