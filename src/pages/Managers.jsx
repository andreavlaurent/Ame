import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Users, 
  Search, 
  Mail, 
  MapPin, 
  Calendar,
  Crown,
  UserPlus,
  TrendingUp
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Managers() {
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadManagers();
  }, []);

  const loadManagers = async () => {
    try {
      const allUsers = await User.list();
      const managerUsers = allUsers.filter(user => user.leadership_level);
      setManagers(managerUsers);
    } catch (error) {
      console.error("Error loading managers:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredManagers = managers.filter(manager => {
    const matchesSearch = manager.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         manager.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         manager.leadership_level?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getLeadershipBadge = (level) => {
    const colors = {
      'RGA': 'bg-purple-100 text-purple-800',
      'MGA': 'bg-blue-100 text-blue-800',
      'GA': 'bg-green-100 text-green-800',
      'SA': 'bg-orange-100 text-orange-800'
    };
    
    return (
      <Badge className={colors[level] || 'bg-gray-100 text-gray-800'}>
        {level}
      </Badge>
    );
  };

  const getManagerStats = () => {
    const totalManagers = managers.length;
    const levelCounts = managers.reduce((acc, manager) => {
      acc[manager.leadership_level] = (acc[manager.leadership_level] || 0) + 1;
      return acc;
    }, {});
    
    return { totalManagers, levelCounts };
  };

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const stats = getManagerStats();

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Managers</h1>
            <p className="text-gray-600 mt-2">
              View and manage all system managers
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline">
              {stats.totalManagers} managers
            </Badge>
            <Link to={createPageUrl("AddManager")}>
              <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
                <UserPlus className="w-4 h-4" />
                Add Manager
              </Button>
            </Link>
          </div>
        </div>

        {/* Manager Level Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {['RGA', 'MGA', 'GA', 'SA'].map((level, index) => {
            const count = stats.levelCounts[level] || 0;
            const colors = [
              'bg-gradient-to-r from-purple-50 to-purple-100',
              'bg-gradient-to-r from-blue-50 to-blue-100', 
              'bg-gradient-to-r from-green-50 to-green-100',
              'bg-gradient-to-r from-orange-50 to-orange-100'
            ];
            const iconColors = [
              'text-purple-600',
              'text-blue-600',
              'text-green-600', 
              'text-orange-600'
            ];
            
            return (
              <Card key={level} className={`border-0 shadow-sm ${colors[index]}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-gray-600">{level} Managers</CardTitle>
                    <Crown className={`w-5 h-5 ${iconColors[index]}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">{count}</div>
                  <p className="text-sm text-gray-600 mt-1">Active managers</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Managers List */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Users className="w-6 h-6 text-blue-600" />
                <CardTitle className="text-xl">All Managers</CardTitle>
              </div>
            </div>
            
            <div className="mt-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search managers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredManagers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {managers.length === 0 ? 'No Managers Yet' : 'No Managers Found'}
                </h3>
                <p className="text-gray-600 mb-4">
                  {managers.length === 0 
                    ? 'Start by adding your first manager to the system' 
                    : 'Try adjusting your search criteria'
                  }
                </p>
                {managers.length === 0 && (
                  <Link to={createPageUrl("AddManager")}>
                    <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
                      <UserPlus className="w-4 h-4" />
                      Add First Manager
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredManagers.map((manager) => (
                  <div key={manager.id} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center relative">
                          <span className="text-white font-medium">
                            {manager.full_name?.[0] || manager.first_name?.[0] || 'M'}
                          </span>
                          <Crown className="w-3 h-3 text-yellow-400 absolute -top-1 -right-1" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 flex items-center gap-2">
                            {manager.full_name || `${manager.first_name} ${manager.last_name}`}
                            {getLeadershipBadge(manager.leadership_level)}
                          </h4>
                          <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {manager.email}
                            </div>
                            {manager.resident_state_license && (
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {manager.resident_state_license}
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Joined {format(new Date(manager.created_date), 'MMM yyyy')}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          Active
                        </Badge>
                        <div className="mt-2">
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <TrendingUp className="w-3 h-3" />
                            <span>Managing team</span>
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