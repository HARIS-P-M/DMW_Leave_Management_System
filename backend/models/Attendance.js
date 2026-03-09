import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },
    employeeName: {
      type: String,
      required: true,
    },
    employeeIdNumber: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    checkIn: {
      time: {
        type: Date,
        required: true,
      },
      location: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point',
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          required: true,
        },
        address: String,
      },
      photo: {
        filename: String,
        url: String,
      },
      deviceInfo: {
        platform: String,
        model: String,
      },
    },
    checkOut: {
      time: Date,
      location: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point',
        },
        coordinates: [Number], // [longitude, latitude]
        address: String,
      },
      photo: {
        filename: String,
        url: String,
      },
    },
    workDuration: {
      type: Number, // in minutes
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'half-day', 'on-leave'],
      default: 'present',
    },
    isLate: {
      type: Boolean,
      default: false,
    },
    lateBy: {
      type: Number, // in minutes
    },
    notes: {
      type: String,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
    },
  },
  {
    timestamps: true,
  }
);

// Create index for geospatial queries
attendanceSchema.index({ 'checkIn.location': '2dsphere' });
attendanceSchema.index({ 'checkOut.location': '2dsphere' });

// Create compound index for employee and date
attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

// Calculate work duration before saving
attendanceSchema.pre('save', function (next) {
  if (this.checkIn.time && this.checkOut.time) {
    const duration = (this.checkOut.time - this.checkIn.time) / (1000 * 60); // minutes
    this.workDuration = Math.round(duration);
  }
  next();
});

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
