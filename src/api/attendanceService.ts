import api from './axios';
import {
  Attendance,
  CheckInData,
  AttendanceStats,
} from '../types';

// Check in
export const checkIn = async (checkInData: CheckInData): Promise<{ message: string; attendance: Attendance }> => {
  const { data } = await api.post('/attendance/check-in', checkInData);
  return data;
};

// Check out
export const checkOut = async (checkOutData: Omit<CheckInData, 'deviceInfo'>): Promise<{ message: string; attendance: Attendance }> => {
  const { data } = await api.post('/attendance/check-out', checkOutData);
  return data;
};

// Get attendance records
export const getAttendanceRecords = async (filters?: {
  startDate?: string;
  endDate?: string;
  employeeId?: string;
  status?: string;
}): Promise<Attendance[]> => {
  const params = new URLSearchParams();
  if (filters?.startDate) params.append('startDate', filters.startDate);
  if (filters?.endDate) params.append('endDate', filters.endDate);
  if (filters?.employeeId) params.append('employeeId', filters.employeeId);
  if (filters?.status) params.append('status', filters.status);

  const { data } = await api.get(`/attendance?${params.toString()}`);
  return data;
};

// Get today's attendance
export const getTodayAttendance = async (): Promise<{
  hasCheckedIn: boolean;
  hasCheckedOut: boolean;
  attendance: Attendance | null;
}> => {
  const { data } = await api.get('/attendance/today');
  return data;
};

// Get attendance by ID
export const getAttendanceById = async (id: string): Promise<Attendance> => {
  const { data } = await api.get(`/attendance/${id}`);
  return data;
};

// Update attendance (HR only)
export const updateAttendance = async (
  id: string,
  updates: { status?: string; notes?: string }
): Promise<Attendance> => {
  const { data } = await api.put(`/attendance/${id}`, updates);
  return data;
};

// Get attendance statistics
export const getAttendanceStats = async (filters?: {
  startDate?: string;
  endDate?: string;
  employeeId?: string;
}): Promise<AttendanceStats> => {
  const params = new URLSearchParams();
  if (filters?.startDate) params.append('startDate', filters.startDate);
  if (filters?.endDate) params.append('endDate', filters.endDate);
  if (filters?.employeeId) params.append('employeeId', filters.employeeId);

  const { data } = await api.get(`/attendance/stats/summary?${params.toString()}`);
  return data;
};

// Get monthly report (HR only)
export const getMonthlyReport = async (year?: number, month?: number): Promise<any> => {
  const params = new URLSearchParams();
  if (year) params.append('year', year.toString());
  if (month) params.append('month', month.toString());

  const { data } = await api.get(`/attendance/report/monthly?${params.toString()}`);
  return data;
};

// Get office location details
export const getOfficeLocation = async (userLocation?: { latitude: number; longitude: number }): Promise<{
  latitude: number;
  longitude: number;
  name: string;
  address: string;
  radiusMeters: number;
  userDistance?: number;
  isWithinRange?: boolean;
  validationMessage?: string;
}> => {
  const params = new URLSearchParams();
  if (userLocation) {
    params.append('latitude', userLocation.latitude.toString());
    params.append('longitude', userLocation.longitude.toString());
  }

  const { data } = await api.get(`/attendance/office-location?${params.toString()}`);
  return data;
};
