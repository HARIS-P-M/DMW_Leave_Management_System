import express from 'express';
import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  addProgressUpdate,
  addComment,
  deleteTask,
  getTaskStats,
  getMyTasks,
} from '../controllers/taskController.js';
import { protect, hrOnly } from '../middleware/auth.js';

const router = express.Router();

// Special routes (must come before :id routes)
router.get('/my-tasks', protect, getMyTasks);
router.get('/stats/summary', protect, getTaskStats);

// Task routes
router.post('/', protect, createTask);
router.get('/', protect, getAllTasks);
router.get('/:id', protect, getTaskById);
router.put('/:id', protect, updateTask);
router.delete('/:id', protect, deleteTask);

// Progress and comments
router.post('/:id/progress', protect, addProgressUpdate);
router.post('/:id/comments', protect, addComment);

export default router;
