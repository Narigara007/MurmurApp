import { useState, useEffect, useCallback } from 'react';
import { storage } from '../services/storage';
import { Task } from '../types';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const stored = await storage.getTasks();
    setTasks(stored);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const addTask = useCallback(async (task: Task) => {
    await storage.addTask(task);
    setTasks(prev => [task, ...prev]);
  }, []);

  const addTasks = useCallback(async (newTasks: Task[]) => {
    const all = [...newTasks, ...(await storage.getTasks())];
    await storage.saveTasks(all);
    setTasks(all);
  }, []);

  const toggleTask = useCallback(async (id: string) => {
    const current = await storage.getTasks();
    const target = current.find(t => t.id === id);
    if (!target) return;
    await storage.updateTask(id, { done: !target.done });
    setTasks(current.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  }, []);

  const updateTask = useCallback(async (id: string, updates: Partial<Task>) => {
    await storage.updateTask(id, updates);
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, ...updates } : t)));
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    await storage.deleteTask(id);
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  return {
    tasks,
    loading,
    addTask,
    addTasks,
    toggleTask,
    updateTask,
    deleteTask,
    reload,
  };
}
