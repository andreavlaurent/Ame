import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Briefcase, 
  Search, 
  Mail, 
  MapPin, 
  Calendar,
  User as UserIcon,
  Clock,
  UserCheck
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

export default function Agents() {
  const [agents, setAgents] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadAgentsAndManagers();
  }, []);

  const loadAgentsAndManagers = async () => {
    try {
      const allUsers = await User.list('-created_date');
      const agentUsers = allUsers.filter(user => user.role !== 'admin' && !user.leadership_level);
      const managerUsers = allUsers.filter(user => !!user.leadership_level);
      setAgents(agentUsers);
      setManagers(managerUsers);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoading(false);
    }
  };

  const getManagerName = (managerId) => {
    const manager = managers.find(m => m.id === managerId);
    return manager?.full_name || 'N/A';
  };

  const filteredAgents = agents.filter(agent => {
    const managerName = getManagerName(agent.manager_id) || '';
    const matchesSearch = agent.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         agent.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         managerName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });
  
  const getStatusBadge = (status) => {
    const styles = {
      'not_started': 'bg-gray-100 text-gray-800',
      'in_progress': 'bg-blue-100 text-blue-800',
      'completed': 'bg-green-100 text-green-800'
    };
    return (
      <Badge className={styles[status] || styles['not_started']}>
        {status?.replace('_', ' ') || 'Not Started'}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="p-8"><div className="animate-pulse h-48 bg-gray-200 rounded-lg"></div></div>
    );
  }

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">All Agents</h1>
          <p className="text-gray-600 mt-2">
            View and manage all agents in the system.
          </p>
        </div>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Briefcase className="w-6 h-6 text-blue-600" />
                <CardTitle className="text-xl">Agent Roster</CardTitle>
                <Badge variant="outline">{filteredAgents.length} agents</Badge>
              </div>
              <div className="w-full md:w-72">
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search agents by name, email, manager..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredAgents.length === 0 ? (
              <div className="text-center py-12">
                <UserIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Agents Found</h3>
                <p className="text-gray-600">There are no agents in the system that match your criteria.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAgents.map((agent) => (
                  <div key={agent.id} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-medium">
                            {agent.full_name?.[0] || 'A'}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 flex items-center gap-2">
                            {agent.full_name}
                          </h4>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-gray-600">
                            <div className="flex items-center gap-1"><Mail className="w-3 h-3" /> {agent.email}</div>
                            {agent.resident_state_license && <div className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {agent.resident_state_license}</div>}
                            <div className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Registered {format(new Date(agent.created_date), 'MMM d, yyyy')}</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right flex-shrink-0">
                        <div className="flex items-center justify-end gap-2">
                            {getStatusBadge(agent.onboarding_status)}
                        </div>
                        <div className="mt-2 text-xs text-gray-500 space-y-1 text-right">
                           <div className="flex items-center justify-end gap-1">
                                <UserCheck className="w-3 h-3"/> 
                                Manager: {getManagerName(agent.manager_id)}
                           </div>
                           <div className="flex items-center justify-end gap-1">
                                <Clock className="w-3 h-3"/> 
                                Last activity: {formatDistanceToNow(new Date(agent.updated_date), { addSuffix: true })}
                           </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}