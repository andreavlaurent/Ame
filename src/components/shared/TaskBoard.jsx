import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Calendar, User, MoreVertical } from "lucide-react";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import AddTaskModal from "./AddTaskModal";
import { Task } from "@/api/entities";

const TASK_STATUSES = [
  { key: 'todo', label: 'To Do', color: 'bg-gray-50 border-gray-200' },
  { key: 'in_progress', label: 'In Progress', color: 'bg-blue-50 border-blue-200' },
  { key: 'review', label: 'Review', color: 'bg-yellow-50 border-yellow-200' },
  { key: 'completed', label: 'Completed', color: 'bg-green-50 border-green-200' }
];

const PRIORITY_COLORS = {
  'low': 'bg-gray-100 text-gray-800',
  'medium': 'bg-yellow-100 text-yellow-800',
  'high': 'bg-red-100 text-red-800'
};

const CATEGORY_COLORS = {
  'licensing': 'bg-blue-100 text-blue-800',
  'training': 'bg-purple-100 text-purple-800',
  'compliance': 'bg-orange-100 text-orange-800',
  'documentation': 'bg-green-100 text-green-800',
  'general': 'bg-gray-100 text-gray-800'
};

export default function TaskBoard({ tasks, onRefresh, currentUser }) {
  const [showAddTask, setShowAddTask] = useState(false);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await Task.update(taskId, { status: newStatus });
      onRefresh();
    } catch (error) {
      console.error("Error updating task status:", error);
    }
  };

  const getTasksByStatus = (status) => {
    return tasks.filter(task => task.status === status);
  };

  return (
    <>
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">Task Management</CardTitle>
            <Button 
              onClick={() => setShowAddTask(true)}
              className="bg-blue-600 hover:bg-blue-700 gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TASK_STATUSES.map((status) => {
              const statusTasks = getTasksByStatus(status.key);
              
              return (
                <div key={status.key} className={`rounded-lg border-2 ${status.color} p-4`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium text-gray-900">{status.label}</h3>
                    <Badge variant="secondary" className="bg-white/50">
                      {statusTasks.length}
                    </Badge>
                  </div>
                  
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {statusTasks.map((task) => (
                      <div key={task.id} className="bg-white rounded-lg p-3 shadow-sm border">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h4 className="font-medium text-sm text-gray-900 line-clamp-2">
                            {task.title}
                          </h4>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-6 w-6">
                                <MoreVertical className="w-3 h-3" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {TASK_STATUSES.map((s) => (
                                <DropdownMenuItem
                                  key={s.key}
                                  onClick={() => handleStatusChange(task.id, s.key)}
                                  disabled={task.status === s.key}
                                >
                                  Move to {s.label}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        
                        {task.description && (
                          <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                            {task.description}
                          </p>
                        )}
                        
                        <div className="flex flex-wrap gap-1 mb-3">
                          <Badge 
                            variant="secondary" 
                            className={`text-xs ${PRIORITY_COLORS[task.priority]} border-0`}
                          >
                            {task.priority}
                          </Badge>
                          <Badge 
                            variant="secondary" 
                            className={`text-xs ${CATEGORY_COLORS[task.category]} border-0`}
                          >
                            {task.category}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          {task.due_date && (
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {format(new Date(task.due_date), 'MMM d')}
                            </div>
                          )}
                          {task.assigned_to && (
                            <div className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              <span>Assigned</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    {statusTasks.length === 0 && (
                      <div className="text-center text-gray-500 text-sm py-8">
                        No tasks in {status.label.toLowerCase()}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <AddTaskModal
        isOpen={showAddTask}
        onClose={() => setShowAddTask(false)}
        onRefresh={onRefresh}
        currentUser={currentUser}
      />
    </>
  );
}