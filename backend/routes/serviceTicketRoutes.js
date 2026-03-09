import express from 'express';
import {
  createServiceTicket,
  getAllServiceTickets,
  getServiceTicketById,
  updateServiceTicket,
  addMediaToTicket,
  submitFeedback,
  deleteServiceTicket,
  getTicketStats,
} from '../controllers/serviceTicketController.js';
import { protect, hrOnly } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Stats route (must come before :id routes)
router.get('/stats/summary', protect, hrOnly, getTicketStats);

// Public routes (protected - requires authentication)
router.post('/', protect, upload.array('images', 5), createServiceTicket);
router.get('/', protect, getAllServiceTickets);
router.get('/:id', protect, getServiceTicketById);
router.post('/:id/media', protect, addMediaToTicket);
router.post('/:id/feedback', protect, submitFeedback);

// HR only routes
router.put('/:id', protect, hrOnly, updateServiceTicket);
router.delete('/:id', protect, hrOnly, deleteServiceTicket);

export default router;
