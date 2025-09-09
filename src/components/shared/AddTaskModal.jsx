import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Task } from "@/api/entities";
import { User } from "@/api/entities";
import { Category } from "@/api/entities";
import { Plus, Save, Link } from "lucide-react";

export default function AddTaskModal({ isOpen, onClose, onRefresh, currentUser }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    assigned_to: '',
    url_link: ''
  });
  const [teamMembers, setTeamMembers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadInitialData = React.useCallback(async () => {
    try {
      const [fetchedCategories, fetchedTeam] = await Promise.all([
        Category.list(),
        currentUser?.leadership_level ? User.filter({ manager_id: currentUser.id }) : Promise.resolve([])
      ]);
      setCategories(fetchedCategories);
      setTeamMembers(fetchedTeam);
      if (fetchedCategories.length > 0 && !formData.category) {
        setFormData(prev => ({...prev, category: fetchedCategories[0].value}));
      }
    } catch (error) {
      console.error("Error loading initial data for modal:", error);
    }
  }, [currentUser?.leadership_level, currentUser?.id, formData.category]);

  useEffect(() => {
    if (isOpen) {
      loadInitialData();
    }
  }, [isOpen, loadInitialData]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) return;

    setLoading(true);
    try {
      await Task.create({
        ...formData,
        created_by: currentUser.id,
        assigned_to: formData.assigned_to || currentUser.id
      });
      
      onRefresh();
      handleClose();
    } catch (error) {
      console.error("Error creating task:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      category: categories.length > 0 ? categories[0].value : '',
      assigned_to: '',
      url_link: ''
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-blue-600" />
            Create New Task
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="title">Task Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Enter task title..."
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Task description..."
              className="mt-1 h-20"
            />
          </div>

          <div>
            <Label htmlFor="url_link">URL Link (Optional)</Label>
            <div className="relative">
              <Link className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                id="url_link"
                value={formData.url_link}
                onChange={(e) => handleInputChange('url_link', e.target.value)}
                placeholder="https://example.com"
                className="pl-10 mt-1"
              />
            </div>
          </div>
          
          <div>
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => handleInputChange('category', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

          {teamMembers.length > 0 && (
            <div>
              <Label htmlFor="assigned_to">Assign To</Label>
              <Select
                value={formData.assigned_to}
                onValueChange={(value) => handleInputChange('assigned_to', value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select member" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Assign to me</SelectItem>
                  {teamMembers.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.full_name || `${member.first_name} ${member.last_name}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={handleClose} disabled={loading}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={loading || !formData.title.trim()}
              className="bg-blue-600 hover:bg-blue-700 gap-2"
            >
              <Save className="w-4 h-4" />
              {loading ? 'Creating...' : 'Create Task'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}