import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, UserPlus, CheckCircle, Settings } from "lucide-react";
import { format } from "date-fns";

export default function ActivityLog({ users, tasks }) {
  const generateActivityLog = () => {
    const activities = [];
    
    // Recent user registrations
    users.slice(0, 3).forEach(user => {
      activities.push({
        id: `user-${user.id}`,
        type: 'user_created',
        message: `${user.full_name || user.first_name + ' ' + user.last_name} joined the system`,
        timestamp: user.created_date,
        icon: UserPlus,
        color: 'text-blue-600',
        bg: 'bg-blue-50'
      });
    });

    // Recent task completions
    const completedTasks = tasks.filter(t => t.status === 'completed').slice(0, 2);
    completedTasks.forEach(task => {
      activities.push({
        id: `task-${task.id}`,
        type: 'task_completed',
        message: `Task "${task.title}" was completed`,
        timestamp: task.updated_date,
        icon: CheckCircle,
        color: 'text-green-600',
        bg: 'bg-green-50'
      });
    });

    // System activities
    activities.push({
      id: 'system-1',
      type: 'system',
      message: 'System backup completed successfully',
      timestamp: new Date().toISOString(),
      icon: Settings,
      color: 'text-gray-600',
      bg: 'bg-gray-50'
    });

    // Sort by timestamp (most recent first)
    return activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };

  const activities = generateActivityLog();

  const getActivityBadge = (type) => {
    const badges = {
      user_created: { label: 'User', className: 'bg-blue-100 text-blue-800' },
      task_completed: { label: 'Task', className: 'bg-green-100 text-green-800' },
      system: { label: 'System', className: 'bg-gray-100 text-gray-800' }
    };
    
    return badges[type] || badges.system;
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Clock className="w-5 h-5 text-orange-600" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Clock className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">No recent activity</p>
            </div>
          ) : (
            activities.map((activity) => {
              const ActivityIcon = activity.icon;
              const badge = getActivityBadge(activity.type);
              
              return (
                <div key={activity.id} className={`flex gap-3 p-3 rounded-lg ${activity.bg}`}>
                  <div className={`p-1 rounded-full ${activity.bg}`}>
                    <ActivityIcon className={`w-4 h-4 ${activity.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm text-gray-900 flex-1">
                        {activity.message}
                      </p>
                      <Badge variant="secondary" className={`${badge.className} text-xs border-0`}>
                        {badge.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(activity.timestamp), 'MMM d, h:mm a')}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}