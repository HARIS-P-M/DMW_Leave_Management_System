import express from 'express';
import {
  checkIn,
  checkOut,
  getAttendanceRecords,
  getTodayAttendance,
  getAttendanceById,
  updateAttendance,
  getAttendanceStats,
  getMonthlyReport,
  getOfficeLocationDetails,
} from '../controllers/attendanceController.js';
import { protect, hrOnly } from '../middleware/auth.js';

const router = express.Router();

// Stats and reports routes (must come before :id routes)
router.get('/stats/summary', protect, getAttendanceStats);
router.get('/report/monthly', protect, hrOnly, getMonthlyReport);
router.get('/today', protect, getTodayAttendance);
router.get('/office-location', protect, getOfficeLocationDetails);

// Employee routes
router.post('/check-in', protect, checkIn);
router.post('/check-out', protect, checkOut);
router.get('/', protect, getAttendanceRecords);
router.get('/:id', protect, getAttendanceById);

// HR only routes
router.put('/:id', protect, hrOnly, updateAttendance);

export default router;
