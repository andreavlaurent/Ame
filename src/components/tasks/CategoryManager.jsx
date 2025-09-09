import React, { useState, useEffect } from 'react';
import { Category } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Edit, Trash2, Save, X, Tag } from 'lucide-react';

export default function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [editingCategory, setEditingCategory] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const fetchedCategories = await Category.list();
    setCategories(fetchedCategories);
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    const newCategoryValue = newCategoryName.trim().toLowerCase().replace(/\s+/g, '_');
    await Category.create({ name: newCategoryName, value: newCategoryValue });
    setNewCategoryName('');
    fetchCategories();
  };

  const handleUpdateCategory = async () => {
    if (!editingCategory || !editingCategory.name.trim()) return;
    await Category.update(editingCategory.id, { name: editingCategory.name });
    setEditingCategory(null);
    fetchCategories();
  };

  const handleDeleteCategory = async (categoryId) => {
    await Category.delete(categoryId);
    fetchCategories();
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Tag className="w-5 h-5 text-blue-600" />
          Manage Categories
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Add new category name..."
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddCategory()}
            />
            <Button onClick={handleAddCategory} className="gap-2 bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4" /> Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <div key={cat.id}>
                {editingCategory?.id === cat.id ? (
                  <div className="flex items-center gap-1 p-1 bg-white border border-blue-500 rounded-md">
                    <Input
                      value={editingCategory.name}
                      onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                      className="h-7 border-0 focus-visible:ring-0"
                      autoFocus
                    />
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={handleUpdateCategory}><Save className="w-4 h-4 text-green-600" /></Button>
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => setEditingCategory(null)}><X className="w-4 h-4 text-gray-500" /></Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 pl-3 p-1 bg-gray-100 rounded-md">
                    <span className="text-sm font-medium">{cat.name}</span>
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => setEditingCategory(cat)}><Edit className="w-3 h-3 text-gray-500 hover:text-blue-600" /></Button>
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => handleDeleteCategory(cat.id)}><Trash2 className="w-3 h-3 text-gray-500 hover:text-red-600" /></Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}