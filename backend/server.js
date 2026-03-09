import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
<<<<<<< HEAD
import passport from 'passport';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import { configurePassport } from './config/passport.js';
import authRoutes from './routes/authRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import leaveRoutes from './routes/leaveRoutes.js';
import profileChangeRequestRoutes from './routes/profileChangeRequestRoutes.js';
import serviceTicketRoutes from './routes/serviceTicketRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
=======
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import leaveRoutes from './routes/leaveRoutes.js';
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19

dotenv.config();
connectDB();

<<<<<<< HEAD
// Configure Passport
configurePassport();

const app = express();

// Configure CORS to allow your frontend
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://dmw-leave-management-system.vercel.app', 'https://dmw-leave-management-system-w6xv.onrender.com'] 
    : ['http://localhost:5173', 'http://localhost:8100', 'http://localhost:3000', 'http://10.1.34.11:5173', 'capacitor://localhost', 'ionic://localhost', 'http://localhost'],
=======
const app = express();

// Enable CORS for all origins (for production, specify your frontend domain)
app.use(cors({
  origin: '*',
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
<<<<<<< HEAD
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Session configuration for Passport
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dmw-leave-management-secret-key-2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/profile-change-requests', profileChangeRequestRoutes);
app.use('/api/service-tickets', serviceTicketRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/tasks', taskRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'DMW CNC Solutions - Employee Management System API' });
=======

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/leaves', leaveRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'DMW CNC Solutions - Leave Management System API' });
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
});

app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
