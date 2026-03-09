import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    taskNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Task description is required'],
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },
    assignedToName: {
      type: String,
      required: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },
    assignedByName: {
      type: String,
      required: true,
    },
    department: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'on-hold', 'completed', 'cancelled'],
      default: 'pending',
    },
    deadline: {
      type: Date,
      required: [true, 'Task deadline is required'],
    },
    startDate: {
      type: Date,
    },
    completionDate: {
      type: Date,
    },
    estimatedHours: {
      type: Number,
    },
    actualHours: {
      type: Number,
    },
    progressPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    category: {
      type: String,
      enum: ['maintenance', 'installation', 'repair', 'inspection', 'training', 'documentation', 'other'],
      default: 'other',
    },
    attachments: [{
      filename: String,
      url: String,
      uploadedAt: {
        type: Date,
        default: Date.now,
      },
    }],
    progressUpdates: [{
      updateText: {
        type: String,
        required: true,
      },
      progressPercentage: {
        type: Number,
        required: true,
      },
      updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
      },
      updatedByName: String,
      updatedAt: {
        type: Date,
        default: Date.now,
      },
      attachments: [{
        filename: String,
        url: String,
      }],
    }],
    comments: [{
      comment: {
        type: String,
        required: true,
      },
      commentedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
      },
      commentedByName: String,
      commentedAt: {
        type: Date,
        default: Date.now,
      },
    }],
    isOverdue: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Generate task number before saving
taskSchema.pre('save', async function (next) {
  if (!this.taskNumber) {
    try {
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const count = await this.constructor.countDocuments();
      this.taskNumber = `TASK-${year}${month}-${String(count + 1).padStart(4, '0')}`;
      next();
    } catch (error) {
      console.error('Error generating task number:', error);
      next(error);
    }
  } else {
    next();
  }
});

// Update overdue status
taskSchema.pre('save', function (next) {
  if (this.deadline && this.status !== 'completed' && this.status !== 'cancelled') {
    this.isOverdue = new Date() > this.deadline;
  }
  next();
});

const Task = mongoose.model('Task', taskSchema);

export default Task;
