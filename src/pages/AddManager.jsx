
import React, { useState } from "react";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Crown, Save, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", 
  "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", 
  "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", 
  "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
];

const LEADERSHIP_LEVELS = ["RGA", "MGA", "GA", "SA"];

// Generate birth date options
const generateDateOptions = () => {
  const currentYear = new Date().getFullYear();
  const startYear = currentYear - 70; // Allow ages up to 70
  const endYear = currentYear - 18; // Minimum age 18
  
  const months = [
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ];
  
  const days = Array.from({ length: 31 }, (_, i) => ({
    value: String(i + 1).padStart(2, '0'),
    label: String(i + 1)
  }));
  
  const years = Array.from({ length: endYear - startYear + 1 }, (_, i) => ({
    value: String(endYear - i),
    label: String(endYear - i)
  }));
  
  return { months, days, years };
};

export default function AddManager() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    first_name: '',
    last_name: '',
    birth_month: '',
    birth_day: '',
    birth_year: '',
    resident_state_license: '',
    leadership_level: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.email || !formData.first_name || !formData.last_name || !formData.birth_month || !formData.birth_day || !formData.birth_year || !formData.resident_state_license || !formData.leadership_level) {
      setMessage({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const userData = {
        ...formData,
        birth_date: `${formData.birth_year}-${formData.birth_month}-${formData.birth_day}`,
        full_name: `${formData.first_name} ${formData.last_name}`,
        role: 'user', // Managers are users with leadership levels
        onboarding_status: 'completed', // Managers start as completed
        onboarding_progress: 100
      };

      await User.create(userData);
      setMessage({ type: 'success', text: 'Manager added successfully!' });
      
      // Reset form
      setFormData({
        email: '',
        first_name: '',
        last_name: '',
        birth_month: '',
        birth_day: '',
        birth_year: '',
        resident_state_license: '',
        leadership_level: ''
      });

      // Navigate back after short delay
      setTimeout(() => {
        navigate(createPageUrl("Managers"));
      }, 1500);
      
    } catch (error) {
      setMessage({ type: 'error', text: 'Error adding manager. Please try again.' });
      console.error("Error creating manager:", error);
    } finally {
      setLoading(false);
    }
  };

  const { months, days, years } = generateDateOptions();

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(createPageUrl("Managers"))}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Add New Manager</h1>
            <p className="text-gray-600 mt-2">Create a new manager account with leadership privileges</p>
          </div>
        </div>

        {message && (
          <Alert className={`mb-6 ${
            message.type === 'success' 
              ? 'border-green-200 bg-green-50 text-green-800' 
              : 'border-red-200 bg-red-50 text-red-800'
          }`}>
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="w-6 h-6 text-blue-600" />
              Manager Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Basic Information */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="first_name">First Name *</Label>
                <Input
                  id="first_name"
                  value={formData.first_name}
                  onChange={(e) => handleInputChange('first_name', e.target.value)}
                  placeholder="Enter first name"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="last_name">Last Name *</Label>
                <Input
                  id="last_name"
                  value={formData.last_name}
                  onChange={(e) => handleInputChange('last_name', e.target.value)}
                  placeholder="Enter last name"
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email">Email Address *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="Enter email address"
                  className="pl-10 mt-1"
                />
              </div>
            </div>

            <div>
              <Label>Birth Date *</Label>
              <div className="grid grid-cols-3 gap-4 mt-1">
                <div>
                  <Select
                    value={formData.birth_month}
                    onValueChange={(value) => handleInputChange('birth_month', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Month" />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map((month) => (
                        <SelectItem key={month.value} value={month.value}>
                          {month.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Select
                    value={formData.birth_day}
                    onValueChange={(value) => handleInputChange('birth_day', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Day" />
                    </SelectTrigger>
                    <SelectContent>
                      {days.map((day) => (
                        <SelectItem key={day.value} value={day.value}>
                          {day.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Select
                    value={formData.birth_year}
                    onValueChange={(value) => handleInputChange('birth_year', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Year" />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map((year) => (
                        <SelectItem key={year.value} value={year.value}>
                          {year.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="state_license">Resident State License *</Label>
                <Select
                  value={formData.resident_state_license}
                  onValueChange={(value) => handleInputChange('resident_state_license', value)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    {US_STATES.map((state) => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="leadership_level">Manager Level *</Label>
                <Select
                  value={formData.leadership_level}
                  onValueChange={(value) => handleInputChange('leadership_level', value)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEADERSHIP_LEVELS.map((level) => (
                      <SelectItem key={level} value={level}>{level}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Manager Level Info */}
            {formData.leadership_level && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">Manager Level: {formData.leadership_level}</h3>
                <p className="text-sm text-blue-700">
                  {formData.leadership_level === 'RGA' && 'Regional General Agent - Highest management level with regional oversight'}
                  {formData.leadership_level === 'MGA' && 'Managing General Agent - Manages multiple general agents and their teams'}
                  {formData.leadership_level === 'GA' && 'General Agent - Manages local agent teams and operations'}
                  {formData.leadership_level === 'SA' && 'Special Agent - Supervises individual agents and small teams'}
                </p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-6 border-t">
              <Button
                variant="outline"
                onClick={() => navigate(createPageUrl("Managers"))}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={loading || !formData.email || !formData.first_name || !formData.last_name || !formData.birth_month || !formData.birth_day || !formData.birth_year || !formData.resident_state_license || !formData.leadership_level}
                className="bg-blue-600 hover:bg-blue-700 gap-2"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Creating...' : 'Create Manager'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
