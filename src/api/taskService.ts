import api from './axios';
import {
  Task,
  CreateTaskData,
  AddProgressData,
  TaskStats,
} from '../types';

// Create task
export const createTask = async (taskData: CreateTaskData): Promise<Task> => {
  const { data } = await api.post('/tasks', taskData);
  return data;
};

// Get all tasks
export const getAllTasks = async (filters?: {
  status?: string;
  priority?: string;
  assignedTo?: string;
  assignedBy?: string;
  category?: string;
}): Promise<Task[]> => {
  const params = new URLSearchParams();
  if (filters?.status) params.append('status', filters.status);
  if (filters?.priority) params.append('priority', filters.priority);
  if (filters?.assignedTo) params.append('assignedTo', filters.assignedTo);
  if (filters?.assignedBy) params.append('assignedBy', filters.assignedBy);
  if (filters?.category) params.append('category', filters.category);

  const { data } = await api.get(`/tasks?${params.toString()}`);
  return data;
};

// Get my tasks (assigned to me)
export const getMyTasks = async (status?: string): Promise<Task[]> => {
  const params = new URLSearchParams();
  if (status) params.append('status', status);

  const { data } = await api.get(`/tasks/my-tasks?${params.toString()}`);
  return data;
};

// Get task by ID
export const getTaskById = async (id: string): Promise<Task> => {
  const { data } = await api.get(`/tasks/${id}`);
  return data;
};

// Update task
export const updateTask = async (
  id: string,
  updates: Partial<Task>
): Promise<Task> => {
  const { data } = await api.put(`/tasks/${id}`, updates);
  return data;
};

// Add progress update
export const addProgressUpdate = async (
  id: string,
  progressData: AddProgressData
): Promise<Task> => {
  const { data } = await api.post(`/tasks/${id}/progress`, progressData);
  return data;
};

// Add comment
export const addComment = async (
  id: string,
  comment: string
): Promise<Task> => {
  const { data } = await api.post(`/tasks/${id}/comments`, { comment });
  return data;
};

// Delete task
export const deleteTask = async (id: string): Promise<void> => {
  await api.delete(`/tasks/${id}`);
};

// Get task statistics
export const getTaskStats = async (): Promise<TaskStats> => {
  const { data } = await api.get('/tasks/stats/summary');
  return data;
};
