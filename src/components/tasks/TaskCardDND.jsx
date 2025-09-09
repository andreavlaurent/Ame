import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreVertical, Edit, Trash2, User, Calendar, Link as LinkIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Category } from '@/api/entities';

export default function TaskCardDND({ provided, snapshot, task, user, onEdit, onDelete }) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      const cats = await Category.list();
      setCategories(cats);
    }
    fetchCategories();
  }, []);

  const getCategoryName = (value) => {
    const category = categories.find(c => c.value === value);
    return category ? category.name : value;
  };
  
  const categoryName = getCategoryName(task.category);

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      className={`bg-white rounded-lg p-3 shadow-sm border ${snapshot.isDragging ? 'shadow-lg ring-2 ring-blue-500' : ''}`}
      style={{
        ...provided.draggableProps.style,
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="font-medium text-sm text-gray-900 line-clamp-2">
          {task.title}
        </h4>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6 flex-shrink-0">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(task)}>
              <Edit className="w-4 h-4 mr-2" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(task.id)} className="text-red-600">
              <Trash2 className="w-4 h-4 mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {task.description && (
        <p className="text-xs text-gray-600 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="flex flex-wrap gap-1 mb-3">
        {categoryName && (
          <Badge variant="secondary" className="text-xs border-0 bg-blue-100 text-blue-800">
            {categoryName}
          </Badge>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-1" title={user.full_name || user.email}>
              <User className="w-3 h-3" />
              <div className="w-5 h-5 bg-gray-200 rounded-full flex items-center justify-center text-[10px] font-bold">
                {user.full_name?.[0] || 'U'}
              </div>
            </div>
          )}
          {task.due_date && (
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {format(new Date(task.due_date), 'MMM d')}
            </div>
          )}
          {task.url_link && (
             <a href={task.url_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-blue-600">
                <LinkIcon className="w-3 h-3" />
                <span>Link</span>
             </a>
          )}
        </div>
      </div>
    </div>
  );
}