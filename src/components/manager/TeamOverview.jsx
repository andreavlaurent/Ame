import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Users, Plus, User, Mail, MapPin } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function TeamOverview({ teamMembers, onRefresh }) {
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
            <CardTitle className="text-xl">Team Overview</CardTitle>
          </div>
          <Link to={createPageUrl("AddAgent")}>
            <Button className="bg-green-600 hover:bg-green-700 gap-2">
              <Plus className="w-4 h-4" />
              Add New Agent
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {teamMembers.length === 0 ? (
          <div className="text-center py-12">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Team Members Yet</h3>
            <p className="text-gray-600 mb-4">Start building your team by adding new agents</p>
            <Link to={createPageUrl("AddAgent")}>
              <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
                <Plus className="w-4 h-4" />
                Add Your First Agent
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {teamMembers.map((member) => (
              <div key={member.id} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-medium">
                        {member.first_name?.[0]}{member.last_name?.[0]}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {member.first_name} {member.last_name}
                      </h4>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {member.email}
                        </div>
                        {member.resident_state_license && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {member.resident_state_license}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right min-w-0 flex-shrink-0">
                    {getStatusBadge(member.onboarding_status)}
                    <div className="mt-2 w-24">
                      <Progress value={member.onboarding_progress || 0} className="h-2" />
                      <span className="text-xs text-gray-500 mt-1 block">
                        {Math.round(member.onboarding_progress || 0)}%
                      </span>
                    </div>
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