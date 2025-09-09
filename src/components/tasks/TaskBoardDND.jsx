import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { Task } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import TaskColumn from './TaskColumn';
import EditTaskModal from './EditTaskModal';

const columnOrder = ['todo', 'in_progress', 'review', 'completed'];
const columnTitles = {
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'Review',
  completed: 'Completed',
};

export default function TaskBoardDND({ initialTasks, users, onRefresh, currentUser }) {
  const [boardData, setBoardData] = useState({ tasks: {}, columns: {}, columnOrder });
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTaskId, setDeletingTaskId] = useState(null);

  useEffect(() => {
    const tasksMap = initialTasks.reduce((acc, task) => {
      acc[task.id] = task;
      return acc;
    }, {});

    const columns = columnOrder.reduce((acc, columnId) => {
      acc[columnId] = {
        id: columnId,
        title: columnTitles[columnId],
        taskIds: [],
      };
      return acc;
    }, {});

    initialTasks.forEach(task => {
      if (columns[task.status]) {
        columns[task.status].taskIds.push(task.id);
      }
    });
    
    setBoardData({ tasks: tasksMap, columns, columnOrder });
  }, [initialTasks]);

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const start = boardData.columns[source.droppableId];
    const finish = boardData.columns[destination.droppableId];

    if (start === finish) {
      // Reordering within the same column
      const newTaskIds = Array.from(start.taskIds);
      newTaskIds.splice(source.index, 1);
      newTaskIds.splice(destination.index, 0, draggableId);

      const newColumn = { ...start, taskIds: newTaskIds };
      setBoardData(prev => ({
        ...prev,
        columns: { ...prev.columns, [newColumn.id]: newColumn },
      }));
    } else {
      // Moving from one column to another
      const startTaskIds = Array.from(start.taskIds);
      startTaskIds.splice(source.index, 1);
      const newStart = { ...start, taskIds: startTaskIds };

      const finishTaskIds = Array.from(finish.taskIds);
      finishTaskIds.splice(destination.index, 0, draggableId);
      const newFinish = { ...finish, taskIds: finishTaskIds };
      
      setBoardData(prev => ({
        ...prev,
        columns: {
          ...prev.columns,
          [newStart.id]: newStart,
          [newFinish.id]: newFinish,
        },
      }));

      // API call to update task status
      Task.update(draggableId, { status: finish.id })
        .catch(err => {
          console.error("Failed to update task status", err);
          onRefresh(); // Revert on failure
        });
    }
  };

  const handleEdit = (task) => setEditingTask(task);
  const handleDeleteRequest = (taskId) => setDeletingTaskId(taskId);

  const handleDeleteConfirm = async () => {
    if (!deletingTaskId) return;
    
    await Task.delete(deletingTaskId);
    setDeletingTaskId(null);
    onRefresh();
  };

  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
          {boardData.columnOrder.map(columnId => {
            const column = boardData.columns[columnId];
            if (!column) return null;
            const tasks = column.taskIds.map(taskId => boardData.tasks[taskId]);

            return (
              <Droppable droppableId={columnId} key={columnId}>
                {(provided, snapshot) => (
                  <TaskColumn
                    provided={provided}
                    snapshot={snapshot}
                    column={column}
                    tasks={tasks}
                    users={users}
                    onEdit={handleEdit}
                    onDelete={handleDeleteRequest}
                  />
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>
      
      {editingTask && (
        <EditTaskModal
          isOpen={!!editingTask}
          onClose={() => setEditingTask(null)}
          onRefresh={onRefresh}
          task={editingTask}
          users={users}
          currentUser={currentUser}
        />
      )}

      <AlertDialog open={!!deletingTaskId} onOpenChange={(open) => !open && setDeletingTaskId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the task.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button onClick={handleDeleteConfirm} className="bg-red-600 hover:bg-red-700">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}