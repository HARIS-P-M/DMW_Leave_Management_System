import mongoose from 'mongoose';

const serviceTicketSchema = new mongoose.Schema(
  {
    ticketNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },
    customerName: {
      type: String,
      required: true,
    },
    customerEmail: {
      type: String,
      required: true,
    },
    customerPhone: {
      type: String,
      required: true,
    },
    machineModel: {
      type: String,
      required: true,
    },
    machineSerialNumber: {
      type: String,
      required: true,
    },
    issueTitle: {
      type: String,
      required: [true, 'Issue title is required'],
      trim: true,
    },
    issueDescription: {
      type: String,
      required: [true, 'Issue description is required'],
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['open', 'assigned', 'in-progress', 'on-hold', 'resolved', 'closed'],
      default: 'open',
    },
    assignedEngineer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
    },
    engineerName: {
      type: String,
    },
    mediaFiles: [{
      filename: String,
      mimetype: String,
      size: Number,
      url: String,
      uploadedAt: {
        type: Date,
        default: Date.now,
      },
    }],
    estimatedRepairTime: {
      type: String, // e.g., "2-3 hours", "1-2 days"
    },
    actualRepairTime: {
      type: String,
    },
    repairNotes: {
      type: String,
    },
    resolutionDetails: {
      type: String,
    },
    customerFeedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
      comment: String,
      submittedAt: Date,
    },
    statusHistory: [{
      status: String,
      changedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
      },
      changedAt: {
        type: Date,
        default: Date.now,
      },
      note: String,
    }],
  },
  {
    timestamps: true,
  }
);

// Generate ticket number before saving
serviceTicketSchema.pre('save', async function (next) {
  console.log('=== Pre-save hook called ===');
  console.log('Current ticketNumber:', this.ticketNumber);
  
  if (!this.ticketNumber) {
    try {
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const count = await this.constructor.countDocuments();
      this.ticketNumber = `DMW-ST-${year}${month}-${String(count + 1).padStart(4, '0')}`;
      console.log('Generated ticketNumber:', this.ticketNumber);
      next();
    } catch (error) {
      console.error('Error generating ticket number:', error);
      next(error);
    }
  } else {
    console.log('Ticket number already exists, skipping generation');
    next();
  }
});

const ServiceTicket = mongoose.model('ServiceTicket', serviceTicketSchema);

export default ServiceTicket;
