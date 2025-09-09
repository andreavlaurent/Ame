import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Task } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import AddTaskModal from "../components/shared/AddTaskModal";
import TaskBoardDND from "../components/tasks/TaskBoardDND";
import CategoryManager from "../components/tasks/CategoryManager";

export default function ManageTasks() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddTask, setShowAddTask] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [user, allTasks, allUsers] = await Promise.all([
        User.me(),
        Task.list('-created_date'),
        User.list()
      ]);
      setCurrentUser(user);
      setTasks(allTasks);
      setUsers(allUsers);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex items-center gap-3 text-lg text-gray-600">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading Task Board...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-full mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Task Management</h1>
              <p className="text-gray-600 mt-2">
                Organize, assign, and track all system tasks.
              </p>
            </div>
            <Button 
              onClick={() => setShowAddTask(true)}
              className="bg-blue-600 hover:bg-blue-700 gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </Button>
          </div>
          
          <div className="mb-8">
            <CategoryManager />
          </div>

          <TaskBoardDND 
            initialTasks={tasks} 
            users={users} 
            onRefresh={handleRefresh}
            currentUser={currentUser}
          />
        </div>
      </div>
      <AddTaskModal
        isOpen={showAddTask}
        onClose={() => setShowAddTask(false)}
        onRefresh={handleRefresh}
        currentUser={currentUser}
      />
    </>
  );
}