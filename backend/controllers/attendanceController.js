import Attendance from '../models/Attendance.js';
import Employee from '../models/Employee.js';
import { validateOfficeLocation, getOfficeLocation } from '../utils/locationUtils.js';

// @desc    Check in
// @route   POST /api/attendance/check-in
// @access  Private
export const checkIn = async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      address,
      photo,
      deviceInfo,
    } = req.body;

    const employee = req.user;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Validate office location
    const locationValidation = validateOfficeLocation(latitude, longitude);
    if (!locationValidation.isWithinRange) {
      return res.status(400).json({ 
        message: 'You must be at the office location to check in',
        details: locationValidation.message,
        distance: locationValidation.distance
      });
    }

    // Check if already checked in today
    const existingAttendance = await Attendance.findOne({
      employeeId: employee._id,
      date: { $gte: today },
    });

    if (existingAttendance) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    // Calculate if late (assuming 9:00 AM is the start time)
    const checkInTime = new Date();
    const expectedTime = new Date();
    expectedTime.setHours(9, 0, 0, 0);

    const isLate = checkInTime > expectedTime;
    const lateBy = isLate ? Math.round((checkInTime - expectedTime) / (1000 * 60)) : 0;

    const attendance = await Attendance.create({
      employeeId: employee._id,
      employeeName: employee.name,
      employeeIdNumber: employee.employeeId,
      date: today,
      checkIn: {
        time: checkInTime,
        location: {
          type: 'Point',
          coordinates: [longitude, latitude], // [longitude, latitude] format for MongoDB
          address,
        },
        photo,
        deviceInfo,
      },
      status: 'present',
      isLate,
      lateBy,
    });

    res.status(201).json({
      message: 'Checked in successfully',
      attendance,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Check out
// @route   POST /api/attendance/check-out
// @access  Private
export const checkOut = async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      address,
      photo,
    } = req.body;

    const employee = req.user;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Validate office location
    const locationValidation = validateOfficeLocation(latitude, longitude);
    if (!locationValidation.isWithinRange) {
      return res.status(400).json({ 
        message: 'You must be at the office location to check out',
        details: locationValidation.message,
        distance: locationValidation.distance
      });
    }

    // Find today's attendance record
    const attendance = await Attendance.findOne({
      employeeId: employee._id,
      date: { $gte: today },
    });

    if (!attendance) {
      return res.status(400).json({ message: 'No check-in record found for today' });
    }

    if (attendance.checkOut.time) {
      return res.status(400).json({ message: 'Already checked out today' });
    }

    attendance.checkOut = {
      time: new Date(),
      location: {
        type: 'Point',
        coordinates: [longitude, latitude],
        address,
      },
      photo,
    };

    await attendance.save();

    res.json({
      message: 'Checked out successfully',
      attendance,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get attendance records
// @route   GET /api/attendance
// @access  Private
export const getAttendanceRecords = async (req, res) => {
  try {
    const { startDate, endDate, employeeId, status } = req.query;
    const filter = {};

    // If user is not HR, only show their attendance
    if (req.user.role !== 'hr') {
      filter.employeeId = req.user._id;
    } else if (employeeId) {
      filter.employeeId = employeeId;
    }

    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    if (status) {
      filter.status = status;
    }

    const attendanceRecords = await Attendance.find(filter)
      .populate('employeeId', 'name employeeId department designation')
      .sort({ date: -1 });

    res.json(attendanceRecords);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get today's attendance status
// @route   GET /api/attendance/today
// @access  Private
export const getTodayAttendance = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      employeeId: req.user._id,
      date: { $gte: today },
    });

    res.json({
      hasCheckedIn: !!attendance,
      hasCheckedOut: attendance?.checkOut?.time ? true : false,
      attendance: attendance || null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance by ID
// @route   GET /api/attendance/:id
// @access  Private
export const getAttendanceById = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id)
      .populate('employeeId', 'name employeeId department designation phoneNumber email');

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    // Check if user has access
    if (req.user.role !== 'hr' && attendance.employeeId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this attendance record' });
    }

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update attendance record
// @route   PUT /api/attendance/:id
// @access  Private (HR only)
export const updateAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    const { status, notes } = req.body;

    if (status) attendance.status = status;
    if (notes) attendance.notes = notes;

    attendance.approvedBy = req.user._id;
    await attendance.save();

    const updatedAttendance = await Attendance.findById(attendance._id)
      .populate('employeeId', 'name employeeId department designation');

    res.json(updatedAttendance);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get attendance statistics
// @route   GET /api/attendance/stats/summary
// @access  Private
export const getAttendanceStats = async (req, res) => {
  try {
    const { startDate, endDate, employeeId } = req.query;
    const filter = {};

    if (req.user.role !== 'hr') {
      filter.employeeId = req.user._id;
    } else if (employeeId) {
      filter.employeeId = employeeId;
    }

    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    } else {
      // Default to current month
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      filter.date = { $gte: firstDay, $lte: lastDay };
    }

    const totalDays = await Attendance.countDocuments(filter);
    const presentDays = await Attendance.countDocuments({ ...filter, status: 'present' });
    const absentDays = await Attendance.countDocuments({ ...filter, status: 'absent' });
    const halfDays = await Attendance.countDocuments({ ...filter, status: 'half-day' });
    const lateDays = await Attendance.countDocuments({ ...filter, isLate: true });

    const avgWorkDuration = await Attendance.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          avgDuration: { $avg: '$workDuration' },
        },
      },
    ]);

    res.json({
      totalDays,
      presentDays,
      absentDays,
      halfDays,
      lateDays,
      avgWorkDurationInHours: avgWorkDuration[0] ? (avgWorkDuration[0].avgDuration / 60).toFixed(2) : 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get monthly attendance report
// @route   GET /api/attendance/report/monthly
// @access  Private (HR only)
export const getMonthlyReport = async (req, res) => {
  try {
    const { year, month } = req.query;
    const targetYear = year ? parseInt(year) : new Date().getFullYear();
    const targetMonth = month ? parseInt(month) - 1 : new Date().getMonth();

    const firstDay = new Date(targetYear, targetMonth, 1);
    const lastDay = new Date(targetYear, targetMonth + 1, 0);

    const attendanceData = await Attendance.aggregate([
      {
        $match: {
          date: { $gte: firstDay, $lte: lastDay },
        },
      },
      {
        $group: {
          _id: '$employeeId',
          employeeName: { $first: '$employeeName' },
          employeeIdNumber: { $first: '$employeeIdNumber' },
          totalDays: { $sum: 1 },
          presentDays: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] },
          },
          absentDays: {
            $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] },
          },
          lateDays: {
            $sum: { $cond: ['$isLate', 1, 0] },
          },
          totalWorkHours: {
            $sum: { $divide: ['$workDuration', 60] },
          },
        },
      },
      {
        $sort: { employeeName: 1 },
      },
    ]);

    res.json({
      year: targetYear,
      month: targetMonth + 1,
      report: attendanceData,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get office location details
// @route   GET /api/attendance/office-location
// @access  Private
export const getOfficeLocationDetails = async (req, res) => {
  try {
    const officeLocation = getOfficeLocation();
    
    // If user location is provided, also return distance calculation
    if (req.query.latitude && req.query.longitude) {
      const userLat = parseFloat(req.query.latitude);
      const userLon = parseFloat(req.query.longitude);
      const locationValidation = validateOfficeLocation(userLat, userLon);
      
      return res.json({
        ...officeLocation,
        userDistance: locationValidation.distance,
        isWithinRange: locationValidation.isWithinRange,
        validationMessage: locationValidation.message,
      });
    }
    
    res.json(officeLocation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
