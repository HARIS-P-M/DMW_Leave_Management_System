import Employee from '../models/Employee.js';
import { generateToken } from '../utils/jwt.js';
<<<<<<< HEAD
import sendEmail from '../utils/sendEmail.js';
import crypto from 'crypto';
=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19

// Register new employee
export const signup = async (req, res) => {
  try {
    const { employeeId, name, email, password, department, designation, phoneNumber, joiningDate } = req.body;

    const employeeExists = await Employee.findOne({ $or: [{ email }, { employeeId }] });

    if (employeeExists) {
      return res.status(400).json({ message: 'Employee already exists with this email or employee ID' });
    }

    const employee = await Employee.create({
      employeeId,
      name,
      email,
      password,
      department,
      designation,
      phoneNumber,
      joiningDate,
      role: 'employee',
    });

    if (employee) {
      res.status(201).json({
        _id: employee._id,
        employeeId: employee.employeeId,
        name: employee.name,
        email: employee.email,
        department: employee.department,
        designation: employee.designation,
        phoneNumber: employee.phoneNumber,
        role: employee.role,
        token: generateToken(employee._id, employee.role),
      });
    } else {
      res.status(400).json({ message: 'Invalid employee data' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// Login employee/HR
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for predefined HR login
    if (email === process.env.HR_EMAIL && password === process.env.HR_PASSWORD) {
      let hrEmployee = await Employee.findOne({ email: process.env.HR_EMAIL }).select('+password');

      if (!hrEmployee) {
        hrEmployee = await Employee.create({
          employeeId: 'HR001',
          name: 'HR Manager',
          email: process.env.HR_EMAIL,
          password: process.env.HR_PASSWORD,
          department: 'Human Resources',
          designation: 'HR Manager',
          phoneNumber: '0000000000',
          joiningDate: new Date(),
          role: 'hr',
        });
      }

      return res.json({
        _id: hrEmployee._id,
        employeeId: hrEmployee.employeeId,
        name: hrEmployee.name,
        email: hrEmployee.email,
        department: hrEmployee.department,
        designation: hrEmployee.designation,
        phoneNumber: hrEmployee.phoneNumber,
        role: hrEmployee.role,
        token: generateToken(hrEmployee._id, hrEmployee.role),
      });
    }

    // Regular employee login
    const employee = await Employee.findOne({ email }).select('+password');

    if (employee && (await employee.matchPassword(password))) {
      res.json({
        _id: employee._id,
        employeeId: employee.employeeId,
        name: employee.name,
        email: employee.email,
        department: employee.department,
        designation: employee.designation,
        phoneNumber: employee.phoneNumber,
        role: employee.role,
        token: generateToken(employee._id, employee.role),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// Get current user profile
export const getProfile = async (req, res) => {
  try {
<<<<<<< HEAD
    console.log('Getting profile for user ID:', req.user?._id);
    
    const employee = await Employee.findById(req.user._id);
    
    if (employee) {
      console.log('Profile found for:', employee.email);
=======
    const employee = await Employee.findById(req.user._id);
    
    if (employee) {
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
      res.json({
        _id: employee._id,
        employeeId: employee.employeeId,
        name: employee.name,
        email: employee.email,
        department: employee.department,
        designation: employee.designation,
        phoneNumber: employee.phoneNumber,
        joiningDate: employee.joiningDate,
        role: employee.role,
<<<<<<< HEAD
        profileCompleted: employee.profileCompleted !== false, // Default to true if not set
      });
    } else {
      console.error('Employee not found for ID:', req.user?._id);
      res.status(404).json({ message: 'Employee not found' });
    }
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Forgot Password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const employee = await Employee.findOne({ email });

    if (!employee) {
      return res.status(404).json({ message: 'No employee found with this email address' });
    }

    // Check if user signed up with Google
    if (employee.authProvider === 'google') {
      return res.status(400).json({ 
        message: 'This account uses Google sign-in. Please login with Google.' 
      });
    }

    // Get reset token
    const resetToken = employee.getResetPasswordToken();

    await employee.save({ validateBeforeSave: false });

    // Create reset url
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    const htmlMessage = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #3880ff; color: white; padding: 20px; text-align: center; }
            .content { padding: 30px; background-color: #f4f4f4; }
            .button { 
              display: inline-block; 
              padding: 12px 30px; 
              background-color: #3880ff; 
              color: white; 
              text-decoration: none; 
              border-radius: 5px;
              margin: 20px 0;
            }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .warning { color: #ff3b30; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>DMW Leave Management System</h1>
            </div>
            <div class="content">
              <h2>Password Reset Request</h2>
              <p>Hello ${employee.name},</p>
              <p>You have requested to reset your password. Click the button below to reset your password:</p>
              <center>
                <a href="${resetUrl}" class="button">Reset Password</a>
              </center>
              <p>Or copy and paste this link in your browser:</p>
              <p style="word-break: break-all; color: #3880ff;">${resetUrl}</p>
              <p class="warning">⚠️ This link will expire in 10 minutes.</p>
              <p>If you did not request this password reset, please ignore this email and your password will remain unchanged.</p>
            </div>
            <div class="footer">
              <p>© 2026 DMW CNC. All rights reserved.</p>
              <p>This is an automated email, please do not reply.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    try {
      await sendEmail({
        email: employee.email,
        subject: 'Password Reset Request - DMW Employee Management',
        html: htmlMessage,
      });

      res.status(200).json({ 
        message: 'Password reset email sent successfully. Please check your inbox.' 
      });
    } catch (error) {
      console.error('Email send error:', error);
      employee.resetPasswordToken = undefined;
      employee.resetPasswordExpire = undefined;
      await employee.save({ validateBeforeSave: false });

      res.status(500).json({ 
        message: 'Email could not be sent. Please try again later or contact support.' 
      });
    }
  } catch (error) {
=======
      });
    } else {
      res.status(404).json({ message: 'Employee not found' });
    }
  } catch (error) {
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
<<<<<<< HEAD

// Reset Password
export const resetPassword = async (req, res) => {
  try {
    const { password } = req.body;

    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resetToken)
      .digest('hex');

    const employee = await Employee.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!employee) {
      return res.status(400).json({ 
        message: 'Invalid or expired password reset token. Please request a new one.' 
      });
    }

    // Set new password
    employee.password = password;
    employee.resetPasswordToken = undefined;
    employee.resetPasswordExpire = undefined;
    await employee.save();

    // Send confirmation email
    const confirmationHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #3880ff; color: white; padding: 20px; text-align: center; }
            .content { padding: 30px; background-color: #f4f4f4; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .success { color: #28a745; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>DMW Employee Management System</h1>
            </div>
            <div class="content">
              <h2 class="success">✓ Password Reset Successful</h2>
              <p>Hello ${employee.name},</p>
              <p>Your password has been successfully reset.</p>
              <p>You can now login with your new password.</p>
              <p>If you did not make this change, please contact HR immediately.</p>
            </div>
            <div class="footer">
              <p>© 2026 DMW CNC. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    try {
      await sendEmail({
        email: employee.email,
        subject: 'Password Reset Successful - DMW Employee Management',
        html: confirmationHtml,
      });
    } catch (error) {
      console.error('Confirmation email error:', error);
    }

    res.status(200).json({
      message: 'Password reset successful. You can now login with your new password.',
      token: generateToken(employee._id, employee.role),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// Google OAuth Success Callback
export const googleAuthCallback = async (req, res) => {
  try {
    // User is authenticated via passport
    const employee = req.user;

    if (!employee) {
      console.error('No user found in request after Google authentication');
      const errorUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=no_user_data`;
      return res.redirect(errorUrl);
    }

    console.log('Google OAuth successful for:', employee.email);

    // Generate JWT token
    const token = generateToken(employee._id, employee.role);

    // Redirect to frontend with token
    const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/google/success?token=${token}&userId=${employee._id}`;
    
    res.redirect(redirectUrl);
  } catch (error) {
    console.error('Google callback error:', error);
    const errorUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=google_auth_failed`;
    res.redirect(errorUrl);
  }
};

// Google OAuth Failure Callback
export const googleAuthFailure = (req, res) => {
  console.error('Google OAuth authentication failed');
  const errorUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=google_auth_failed`;
  res.redirect(errorUrl);
};

// Complete OAuth Profile
export const completeOAuthProfile = async (req, res) => {
  try {
    const { employeeId, department, designation, phoneNumber, joiningDate } = req.body;

    // Validate employee ID format (exactly 6 digits)
    if (!employeeId || !/^\d{6}$/.test(employeeId)) {
      return res.status(400).json({ message: 'Employee ID must be exactly 6 digits' });
    }

    // Check if employee ID already exists (exclude current user)
    const existingEmployee = await Employee.findOne({ 
      employeeId, 
      _id: { $ne: req.user._id } 
    });

    if (existingEmployee) {
      return res.status(400).json({ message: 'Employee ID already exists' });
    }

    // Update user profile
    const employee = await Employee.findById(req.user._id);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    if (employee.profileCompleted) {
      return res.status(400).json({ message: 'Profile already completed' });
    }

    // Update fields
    employee.employeeId = employeeId;
    employee.department = department;
    employee.designation = designation;
    employee.phoneNumber = phoneNumber;
    employee.joiningDate = joiningDate || new Date();
    employee.profileCompleted = true;

    await employee.save();

    res.json({
      _id: employee._id,
      employeeId: employee.employeeId,
      name: employee.name,
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      phoneNumber: employee.phoneNumber,
      joiningDate: employee.joiningDate,
      role: employee.role,
      profileCompleted: employee.profileCompleted,
    });
  } catch (error) {
    console.error('Profile completion error:', error);
    res.status(500).json({ message: error.message });
  }
};

=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
