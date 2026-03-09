export interface User {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  phoneNumber?: string;
  joiningDate?: string;
  role: 'employee' | 'hr';
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  employeeId: string;
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  department: string;
  designation: string;
  phoneNumber: string;
  joiningDate: string;
}

export interface AuthResponse {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  phoneNumber?: string;
  role: 'employee' | 'hr';
  token: string;
}

export interface ApiError {
  message: string;
<<<<<<< HEAD
}

// Service Ticket Types
export interface ServiceTicket {
  _id: string;
  ticketNumber: string;
  customerId: string | User;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  machineModel: string;
  machineSerialNumber: string;
  issueTitle: string;
  issueDescription: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'assigned' | 'in-progress' | 'on-hold' | 'resolved' | 'closed';
  assignedEngineer?: string | User;
  engineerName?: string;
  mediaFiles: MediaFile[];
  estimatedRepairTime?: string;
  actualRepairTime?: string;
  repairNotes?: string;
  resolutionDetails?: string;
  customerFeedback?: CustomerFeedback;
  statusHistory: StatusHistory[];
  createdAt: string;
  updatedAt: string;
}

export interface MediaFile {
  filename: string;
  mimetype: string;
  size: number;
  url: string;
  uploadedAt: string;
}

export interface CustomerFeedback {
  rating: number;
  comment: string;
  submittedAt: string;
}

export interface StatusHistory {
  status: string;
  changedBy: string | User;
  changedAt: string;
  note: string;
}

export interface CreateServiceTicketData {
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  machineModel: string;
  machineSerialNumber: string;
  issueTitle: string;
  issueDescription: string;
  priority?: 'low' | 'medium' | 'high' | 'critical';
}

// Attendance Types
export interface Attendance {
  _id: string;
  employeeId: string | User;
  employeeName: string;
  employeeIdNumber: string;
  date: string;
  checkIn: CheckInOut;
  checkOut?: CheckInOut;
  workDuration?: number;
  status: 'present' | 'absent' | 'half-day' | 'on-leave';
  isLate: boolean;
  lateBy?: number;
  notes?: string;
  approvedBy?: string | User;
  createdAt: string;
  updatedAt: string;
}

export interface CheckInOut {
  time: string;
  location: LocationData;
  photo?: PhotoData;
  deviceInfo?: DeviceInfo;
}

export interface LocationData {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
  address?: string;
}

export interface PhotoData {
  filename: string;
  url: string;
}

export interface DeviceInfo {
  platform?: string;
  model?: string;
}

export interface CheckInData {
  latitude: number;
  longitude: number;
  address?: string;
  photo?: PhotoData;
  deviceInfo?: DeviceInfo;
}

export interface AttendanceStats {
  totalDays: number;
  presentDays: number;
  absentDays: number;
  halfDays: number;
  lateDays: number;
  avgWorkDurationInHours: string;
}

// Task Types
export interface Task {
  _id: string;
  taskNumber: string;
  title: string;
  description: string;
  assignedTo: string | User;
  assignedToName: string;
  assignedBy: string | User;
  assignedByName: string;
  department: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in-progress' | 'on-hold' | 'completed' | 'cancelled';
  deadline: string;
  startDate?: string;
  completionDate?: string;
  estimatedHours?: number;
  actualHours?: number;
  progressPercentage: number;
  category: 'maintenance' | 'installation' | 'repair' | 'inspection' | 'training' | 'documentation' | 'other';
  attachments: Attachment[];
  progressUpdates: ProgressUpdate[];
  comments: Comment[];
  isOverdue: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  filename: string;
  url: string;
  uploadedAt?: string;
}

export interface ProgressUpdate {
  updateText: string;
  progressPercentage: number;
  updatedBy: string | User;
  updatedByName: string;
  updatedAt: string;
  attachments: Attachment[];
}

export interface Comment {
  comment: string;
  commentedBy: string | User;
  commentedByName: string;
  commentedAt: string;
}

export interface CreateTaskData {
  title: string;
  description: string;
  assignedTo: string;
  deadline: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  category?: 'maintenance' | 'installation' | 'repair' | 'inspection' | 'training' | 'documentation' | 'other';
  estimatedHours?: number;
  department?: string;
}

export interface AddProgressData {
  updateText: string;
  progressPercentage?: number;
  attachments?: Attachment[];
}

export interface TaskStats {
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  overdueTasks: number;
  tasksByPriority: Array<{ _id: string; count: number }>;
  tasksByCategory: Array<{ _id: string; count: number }>;
  avgCompletionTimeInDays: string;
=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
}