
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, AlertCircle, Calendar } from "lucide-react"; // Removed Flag
import { format } from "date-fns";
import { Task } from "@/api/entities";

const CATEGORY_COLORS = {
  'licensing': 'bg-blue-100 text-blue-800',
  'training': 'bg-purple-100 text-purple-800',
  'compliance': 'bg-orange-100 text-orange-800',
  'documentation': 'bg-green-100 text-green-800',
  'general': 'bg-gray-100 text-gray-800'
};

export default function MyTasks({ tasks, onRefresh }) {
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await Task.update(taskId, { status: newStatus });
      onRefresh();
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
      default:
        return <AlertCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl">My Tasks</CardTitle>
        <p className="text-gray-600">Complete these tasks to progress through onboarding</p>
      </CardHeader>
      <CardContent>
        {tasks.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Tasks Yet</h3>
            <p className="text-gray-600">Your manager will assign tasks to help guide your onboarding process</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Pending Tasks */}
            {pendingTasks.length > 0 && (
              <div>
                <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-blue-600" />
                  Pending Tasks ({pendingTasks.length})
                </h3>
                <div className="space-y-3">
                  {pendingTasks.map((task) => (
                    <div key={task.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          {getStatusIcon(task.status)}
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 mb-1">{task.title}</h4>
                            {task.description && (
                              <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                            )}
                            
                            <div className="flex flex-wrap gap-2 mb-3">
                              <Badge 
                                variant="secondary" 
                                className={`text-xs ${CATEGORY_COLORS[task.category] || 'bg-gray-100 text-gray-800'} border-0`}
                              >
                                {task.category}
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
                                <Button
                                  size="sm"
                                  onClick={() => handleStatusChange(task.id, 'completed')}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  Mark Complete
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Completed Tasks */}
            {completedTasks.length > 0 && (
              <div>
                <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  Completed Tasks ({completedTasks.length})
                </h3>
                <div className="space-y-2">
                  {completedTasks.slice(0, 3).map((task) => (
                    <div key={task.id} className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{task.title}</h4>
                          <p className="text-xs text-gray-600 mt-1">
                            Completed on {format(new Date(task.updated_date), 'MMM d, yyyy')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {completedTasks.length > 3 && (
                    <p className="text-sm text-gray-500 text-center mt-2">
                      +{completedTasks.length - 3} more completed tasks
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
