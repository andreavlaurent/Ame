import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { 
  Users, 
  Search, 
  Filter, 
  Mail, 
  MapPin, 
  Calendar,
  Crown,
  User as UserIcon
} from "lucide-react";
import { format } from "date-fns";

export default function UserManagement({ users, onRefresh }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || 
                       (filterRole === 'admin' && user.role === 'admin') ||
                       (filterRole === 'manager' && user.leadership_level) ||
                       (filterRole === 'agent' && user.role === 'user' && !user.leadership_level);
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (user) => {
    if (user.role === 'admin') {
      return <Badge className="bg-red-100 text-red-800">Admin</Badge>;
    }
    if (user.leadership_level) {
      return <Badge className="bg-blue-100 text-blue-800">{user.leadership_level}</Badge>;
    }
    return <Badge variant="outline">Agent</Badge>;
  };

  const getStatusBadge = (status) => {
    const styles = {
      'not_started': 'bg-gray-50 text-gray-700 border-gray-200',
      'in_progress': 'bg-blue-50 text-blue-700 border-blue-200',
      'completed': 'bg-green-50 text-green-700 border-green-200'
    };
    
    return (
      <Badge variant="outline" className={styles[status] || styles['not_started']}>
        {status?.replace('_', ' ') || 'Not Started'}
      </Badge>
    );
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-blue-600" />
            <CardTitle className="text-xl">User Management</CardTitle>
          </div>
          <Badge variant="outline">
            {filteredUsers.length} users
          </Badge>
        </div>
        
        <div className="flex gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admins</option>
            <option value="manager">Managers</option>
            <option value="agent">Agents</option>
          </select>
        </div>
      </CardHeader>
      <CardContent>
        {filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <UserIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Users Found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredUsers.map((user) => (
              <div key={user.id} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center relative">
                      <span className="text-white font-medium">
                        {user.full_name?.[0] || user.first_name?.[0] || 'U'}
                      </span>
                      {user.role === 'admin' && (
                        <Crown className="w-3 h-3 text-yellow-400 absolute -top-1 -right-1" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 flex items-center gap-2">
                        {user.full_name || `${user.first_name} ${user.last_name}`}
                        {getRoleBadge(user)}
                      </h4>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {user.email}
                        </div>
                        {user.resident_state_license && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {user.resident_state_license}
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(user.created_date), 'MMM yyyy')}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right min-w-0 flex-shrink-0">
                    {getStatusBadge(user.onboarding_status)}
                    {user.role === 'user' && (
                      <div className="mt-2 w-24">
                        <Progress value={user.onboarding_progress || 0} className="h-2" />
                        <span className="text-xs text-gray-500 mt-1 block">
                          {Math.round(user.onboarding_progress || 0)}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}