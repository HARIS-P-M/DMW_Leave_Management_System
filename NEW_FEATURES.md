# DMW Leave Management System - New Features Documentation

## Overview
This document describes the new features integrated into the DMW Leave Management System:
1. CNC Machine Service Request System
2. Employee Attendance System
3. Employee Task Management System
4. **Forgot Password Functionality**
5. **Google OAuth Sign In/Sign Up**

---

## 4. Forgot Password Functionality

### Description
A secure email-based password reset system that allows users to recover their accounts.

### Features

- **Email Verification**: Password reset link sent to registered email
- **Secure Tokens**: One-time use tokens with 10-minute expiration
- **Email Notifications**: Beautiful HTML emails with reset instructions
- **Confirmation Emails**: Sent after successful password reset
- **Google Account Detection**: Prevents password reset for Google OAuth accounts

### User Flow

1. Click "Forgot Password?" on login page
2. Enter email address
3. Receive reset link via email
4. Click link (valid for 10 minutes)
5. Enter and confirm new password
6. Receive confirmation email
7. Login with new password

### API Endpoints

```
POST /api/auth/forgot-password
Body: { email: string }
Response: { message: "Password reset email sent successfully" }

PUT /api/auth/reset-password/:resetToken
Body: { password: string }
Response: { message: "Password reset successful", token: string }
```

### Security Features

- Tokens are hashed (SHA-256) before storage
- 10-minute expiration for security
- One-time use tokens (auto-deleted after use)
- Prevents password reset for OAuth accounts
- Email confirmation after successful reset

---

## 5. Google OAuth Authentication

### Description
Social authentication integration that allows users to sign in or sign up using their Google account.

### Features

- **Quick Sign Up**: Create account with one click using Google profile
- **Seamless Login**: No need to remember passwords
- **Account Linking**: Links Google account to existing email accounts
- **Auto Profile Setup**: Automatically populates name and email from Google
- **Secure Authentication**: Uses OAuth 2.0 protocol

### User Flow

**For New Users:**
1. Click "Continue with Google" or "Sign up with Google"
2. Select Google account
3. Grant permissions
4. Account automatically created with Google profile data
5. Redirected to employee dashboard

**For Existing Users:**
1. Click "Continue with Google"
2. If email matches existing account, Google ID is linked
3. Automatic login and redirect to dashboard

### API Endpoints

```
GET /api/auth/google
Initiates Google OAuth flow

GET /api/auth/google/callback
Handles OAuth callback from Google

GET /api/auth/google/failure
Handles authentication failures
```

### Account Creation

When a user signs up with Google:
- **Employee ID**: Auto-generated (EMP + timestamp)
- **Name**: From Google profile
- **Email**: From Google profile
- **Department**: "Not Assigned" (can be updated by HR)
- **Designation**: "Not Assigned" (can be updated by HR)
- **Phone**: Default placeholder (can be updated)
- **Auth Provider**: Marked as "google"

### Security Features

- Uses OAuth 2.0 protocol
- No password stored for OAuth accounts
- Secure session management
- Google account verification
- Authorized redirect URIs restriction

---

## 1. CNC Machine Service Request System

### Description
A comprehensive service ticket management system that allows customers to create and track machine service requests, with support for media uploads and real-time status updates.

### Features

#### For Employees/Customers:
- **Create Service Tickets**
  - Machine Model and Serial Number
  - Issue Title and Description
  - Priority Levels (Low, Medium, High, Critical)
  - Media File Attachments (Photos/Videos)

- **Track Service Tickets**
  - View all personal service tickets
  - Real-time status updates (Open, Assigned, In Progress, Resolved, Closed)
  - Assigned engineer information
  - Estimated repair time
  - Submit customer feedback with ratings

#### For HR/Managers:
- **Manage All Service Tickets**
  - View and filter all tickets by status and priority
  - Assign engineers to tickets
  - Update ticket status
  - Add repair notes and resolution details
  - Set estimated repair times
  - View ticket statistics and analytics

### API Endpoints

#### Customer Endpoints:
- `POST /api/service-tickets` - Create new service ticket
- `GET /api/service-tickets` - Get all personal tickets
- `GET /api/service-tickets/:id` - Get ticket details
- `POST /api/service-tickets/:id/media` - Add media files
- `POST /api/service-tickets/:id/feedback` - Submit feedback

#### HR Endpoints:
- `PUT /api/service-tickets/:id` - Update ticket
- `DELETE /api/service-tickets/:id` - Delete ticket
- `GET /api/service-tickets/stats/summary` - Get ticket statistics

### Database Schema
```javascript
{
  ticketNumber: "DMW-202603-0001",
  customerId: ObjectId,
  machineModel: String,
  machineSerialNumber: String,
  issueTitle: String,
  issueDescription: String,
  priority: "low" | "medium" | "high" | "critical",
  status: "open" | "assigned" | "in-progress" | "on-hold" | "resolved" | "closed",
  assignedEngineer: ObjectId,
  mediaFiles: [{ filename, url, mimetype, size }],
  estimatedRepairTime: String,
  customerFeedback: { rating, comment }
}
```

---

## 2. Employee Attendance System

### Description
A mobile-based attendance tracking system with GPS location verification for accurate check-in/check-out records.

### Features

#### For All Employees:
- **Check In/Check Out**
  - One-tap check-in and check-out
  - Automatic GPS location capture
  - Device information tracking
  - Late detection and recording
  - Work duration calculation

- **View Attendance History**
  - Personal attendance records
  - Monthly statistics
  - Work duration tracking
  - Present/Absent/Late days count
  - Average work hours per day

#### For HR/Managers:
- **Attendance Management**
  - View all employee attendance
  - Filter by date range and employee
  - Monthly attendance reports
  - Attendance statistics dashboard
  - Approve/modify attendance records

### API Endpoints

#### Employee Endpoints:
- `POST /api/attendance/check-in` - Check in with GPS location
- `POST /api/attendance/check-out` - Check out with GPS location
- `GET /api/attendance/today` - Get today's attendance status
- `GET /api/attendance` - Get personal attendance records
- `GET /api/attendance/stats/summary` - Get personal attendance stats

#### HR Endpoints:
- `GET /api/attendance` - Get all employee attendance
- `PUT /api/attendance/:id` - Update attendance record
- `GET /api/attendance/report/monthly` - Get monthly report

### Database Schema
```javascript
{
  employeeId: ObjectId,
  employeeName: String,
  date: Date,
  checkIn: {
    time: Date,
    location: {
      type: "Point",
      coordinates: [longitude, latitude],
      address: String
    },
    photo: { filename, url },
    deviceInfo: { platform, model }
  },
  checkOut: {
    time: Date,
    location: { ... }
  },
  workDuration: Number, // in minutes
  status: "present" | "absent" | "half-day" | "on-leave",
  isLate: Boolean,
  lateBy: Number // in minutes
}
```

---

## 3. Employee Task Management System

### Description
A comprehensive task assignment and tracking system for managers to delegate work and monitor progress.

### Features

#### For Employees:
- **View My Tasks**
  - All assigned tasks
  - Filter by status
  - Progress tracking
  - Deadline information
  - Overdue indicators

- **Task Updates**
  - Add progress updates with percentage
  - Add comments
  - Update task status
  - Track completion time

#### For HR/Managers:
- **Create and Assign Tasks**
  - Assign tasks to employees
  - Set deadlines and priorities
  - Categorize tasks (Maintenance, Repair, Installation, etc.)
  - Estimate work hours
  - Attach files

- **Monitor Task Progress**
  - View all tasks
  - Track progress updates
  - View task statistics
  - Filter by status, priority, category
  - Average completion time metrics

### API Endpoints

#### Employee Endpoints:
- `GET /api/tasks/my-tasks` - Get assigned tasks
- `GET /api/tasks/:id` - Get task details
- `POST /api/tasks/:id/progress` - Add progress update
- `POST /api/tasks/:id/comments` - Add comment
- `PUT /api/tasks/:id` - Update task status

#### HR Endpoints:
- `POST /api/tasks` - Create new task
- `GET /api/tasks` - Get all tasks
- `DELETE /api/tasks/:id` - Delete task
- `GET /api/tasks/stats/summary` - Get task statistics

### Database Schema
```javascript
{
  taskNumber: "TASK-202603-0001",
  title: String,
  description: String,
  assignedTo: ObjectId,
  assignedBy: ObjectId,
  department: String,
  priority: "low" | "medium" | "high" | "urgent",
  status: "pending" | "in-progress" | "on-hold" | "completed" | "cancelled",
  deadline: Date,
  progressPercentage: Number,
  category: "maintenance" | "installation" | "repair" | "inspection" | "training" | "documentation" | "other",
  progressUpdates: [
    {
      updateText: String,
      progressPercentage: Number,
      updatedBy: ObjectId,
      updatedAt: Date
    }
  ],
  comments: [
    {
      comment: String,
      commentedBy: ObjectId,
      commentedAt: Date
    }
  ],
  isOverdue: Boolean
}
```

---

## Navigation Structure

### Employee Navigation
- **Leave Management**
  - Apply For Leave
  - Applied Leave(s)
  - Dashboard

- **Service Tickets**
  - Create Ticket
  - My Tickets

- **Attendance**
  - Check In/Out
  - My Attendance

- **Tasks**
  - My Tasks

### HR Navigation
- **Management**
  - Overview
  - Employees
  - Leave Requests
  - Profile Requests

- **Service Tickets**
  - All Tickets

- **Attendance**
  - Check In/Out
  - All Attendance

- **Task Management**
  - Create Task
  - All Tasks

---

## Value Proposition

### 1. Service Ticket System
- **Improves Customer Support**: Centralized ticket management system
- **Reduces Manual Communication**: Eliminates WhatsApp and phone call chaos
- **Tracking and Accountability**: Every issue is logged and tracked
- **Data Analytics**: Gain insights into common machine issues

### 2. Attendance System
- **GPS Verification**: Ensures employees are at the right location
- **Automated Tracking**: No manual attendance registers
- **Real-time Data**: Instant access to attendance records
- **Analytics**: Track attendance patterns and work hours

### 3. Task Management System
- **Improved Productivity**: Clear task assignment and tracking
- **Accountability**: Everyone knows their responsibilities
- **Progress Visibility**: Managers can monitor work progress
- **Deadline Management**: Never miss important deadlines

---

## Installation and Setup

### Backend Setup
The new features are already integrated into the existing backend. The following routes are now available:
- `/api/service-tickets/*`
- `/api/attendance/*`
- `/api/tasks/*`

### Frontend Setup
All components are integrated into the Employee and HR dashboards. Access them through the side navigation menu.

---

## Technology Stack

### Backend:
- **Models**: Mongoose schemas for ServiceTicket, Attendance, and Task
- **Controllers**: Business logic for all CRUD operations
- **Routes**: Express routes with authentication middleware
- **Authentication**: JWT-based with role-based access control

### Frontend:
- **Components**: React/Ionic components for each feature
- **Services**: Axios-based API services
- **Types**: TypeScript interfaces for type safety
- **UI**: Ionic UI components with custom CSS

---

## Security Features

1. **Authentication**: All endpoints require valid JWT token
2. **Authorization**: Role-based access control (Employee vs HR)
3. **Data Validation**: Input validation on both frontend and backend
4. **Privacy**: Employees can only access their own data (except HR)

---

## Future Enhancements

### Service Tickets:
- Real-time notifications
- WhatsApp integration for updates
- Spare parts inventory tracking
- Service history reports

### Attendance:
- Facial recognition check-in
- Biometric integration
- Shift management
- Leave integration with attendance

### Tasks:
- Task dependencies
- Gantt chart visualization
- Time tracking integration
- Recurring tasks

---

## Support and Maintenance

For any issues or questions regarding the new features, please contact:
- Development Team: [dev@dmwcnc.com]
- HR Department: [hr@dmwcnc.com]

---

## Version History

- **v2.0.0** (March 2026): Added Service Tickets, Attendance, and Task Management systems
- **v1.0.0**: Initial Leave Management System
