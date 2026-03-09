import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
<<<<<<< HEAD
import crypto from 'crypto';
=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19

const employeeSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    joiningDate: {
      type: Date,
      required: [true, 'Joining date is required'],
    },
    role: {
      type: String,
<<<<<<< HEAD
      enum: ['employee', 'manager', 'hr'],
=======
      enum: ['employee', 'hr'],
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
      default: 'employee',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
<<<<<<< HEAD
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    profileCompleted: {
      type: Boolean,
      default: true, // true for local signups, false for OAuth incomplete profiles
    },
    resetPasswordToken: {
      type: String,
    },
    resetPasswordExpire: {
      type: Date,
    },
=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
employeeSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare password
employeeSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

<<<<<<< HEAD
// Generate password reset token
employeeSchema.methods.getResetPasswordToken = function () {
  // Generate token
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  // Hash token and set to resetPasswordToken field
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  
  // Set expire time (10 minutes)
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
  
  return resetToken;
};

=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
const Employee = mongoose.model('Employee', employeeSchema);

export default Employee;
