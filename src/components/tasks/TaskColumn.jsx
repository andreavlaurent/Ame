import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Badge } from '@/components/ui/badge';
import TaskCardDND from './TaskCardDND';

const columnStyles = {
  todo: { bg: 'bg-gray-50', border: 'border-gray-200' },
  in_progress: { bg: 'bg-blue-50', border: 'border-blue-200' },
  review: { bg: 'bg-yellow-50', border: 'border-yellow-200' },
  completed: { bg: 'bg-green-50', border: 'border-green-200' },
};

export default function TaskColumn({ provided, snapshot, column, tasks, users, onEdit, onDelete }) {
  const styles = columnStyles[column.id] || columnStyles.todo;

  return (
    <div
      {...provided.droppableProps}
      ref={provided.innerRef}
      className={`rounded-lg border-2 ${styles.border} ${styles.bg} p-4 flex flex-col min-h-[300px] transition-colors duration-200 ${snapshot.isDraggingOver ? 'bg-opacity-50' : ''}`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium text-gray-900">{column.title}</h3>
        <Badge variant="secondary" className="bg-white/50">
          {tasks.length}
        </Badge>
      </div>

      <div className="space-y-3 flex-grow overflow-y-auto pr-1">
        {tasks.map((task, index) => {
          if (!task) return null;
          const user = users.find(u => u.id === task.assigned_to);

          return (
            <Draggable key={task.id} draggableId={task.id} index={index}>
              {(provided, snapshot) => (
                 <TaskCardDND
                    provided={provided}
                    snapshot={snapshot}
                    task={task}
                    user={user}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
              )}
            </Draggable>
          );
        })}
        {provided.placeholder}
        
        {tasks.length === 0 && (
          <div className="text-center text-gray-500 text-sm py-8 flex-grow flex items-center justify-center">
            No tasks in this column
          </div>
        )}
      </div>
    </div>
  );
}