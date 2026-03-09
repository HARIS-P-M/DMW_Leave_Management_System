import Task from '../models/Task.js';
import Employee from '../models/Employee.js';

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private (HR/Manager only)
export const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      assignedTo,
      deadline,
      priority,
      category,
      estimatedHours,
      department,
    } = req.body;

    // Get assigned employee details
    const assignedEmployee = await Employee.findById(assignedTo);
    if (!assignedEmployee) {
      return res.status(404).json({ message: 'Assigned employee not found' });
    }

    const task = await Task.create({
      title,
      description,
      assignedTo,
      assignedToName: assignedEmployee.name,
      assignedBy: req.user._id,
      assignedByName: req.user.name,
      department: department || assignedEmployee.department,
      deadline,
      priority: priority || 'medium',
      category: category || 'other',
      estimatedHours,
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
export const getAllTasks = async (req, res) => {
  try {
    const { status, priority, assignedTo, assignedBy, category } = req.query;
    const filter = {};

    // If user is not HR, only show tasks assigned to them or by them
    if (req.user.role !== 'hr') {
      filter.$or = [
        { assignedTo: req.user._id },
        { assignedBy: req.user._id },
      ];
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (assignedBy) filter.assignedBy = assignedBy;
    if (category) filter.category = category;

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email employeeId department designation')
      .populate('assignedBy', 'name email employeeId')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get task by ID
// @route   GET /api/tasks/:id
// @access  Private
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email employeeId department designation phoneNumber')
      .populate('assignedBy', 'name email employeeId')
      .populate('progressUpdates.updatedBy', 'name')
      .populate('comments.commentedBy', 'name');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user has access to this task
    if (
      req.user.role !== 'hr' &&
      task.assignedTo._id.toString() !== req.user._id.toString() &&
      task.assignedBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to view this task' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user has permission to update
    const canUpdate =
      req.user.role === 'hr' ||
      task.assignedBy.toString() === req.user._id.toString() ||
      task.assignedTo.toString() === req.user._id.toString();

    if (!canUpdate) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    const {
      title,
      description,
      status,
      priority,
      deadline,
      estimatedHours,
      actualHours,
      category,
      startDate,
      completionDate,
    } = req.body;

    if (title) task.title = title;
    if (description) task.description = description;
    if (priority) task.priority = priority;
    if (deadline) task.deadline = deadline;
    if (estimatedHours !== undefined) task.estimatedHours = estimatedHours;
    if (actualHours !== undefined) task.actualHours = actualHours;
    if (category) task.category = category;
    if (startDate) task.startDate = startDate;

    if (status) {
      task.status = status;
      if (status === 'in-progress' && !task.startDate) {
        task.startDate = new Date();
      }
      if (status === 'completed') {
        task.completionDate = completionDate || new Date();
        task.progressPercentage = 100;
      }
    }

    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email employeeId department')
      .populate('assignedBy', 'name email employeeId');

    res.json(updatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Add progress update to task
// @route   POST /api/tasks/:id/progress
// @access  Private
export const addProgressUpdate = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user is assigned to this task
    if (task.assignedTo.toString() !== req.user._id.toString() && req.user.role !== 'hr') {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    const { updateText, progressPercentage, attachments } = req.body;

    task.progressUpdates.push({
      updateText,
      progressPercentage: progressPercentage || task.progressPercentage,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      attachments: attachments || [],
    });

    if (progressPercentage !== undefined) {
      task.progressPercentage = progressPercentage;
    }

    // Auto-update status based on progress
    if (task.progressPercentage === 0 && task.status === 'pending') {
      // Keep as pending
    } else if (task.progressPercentage > 0 && task.progressPercentage < 100 && task.status === 'pending') {
      task.status = 'in-progress';
      task.startDate = task.startDate || new Date();
    } else if (task.progressPercentage === 100 && task.status !== 'completed') {
      task.status = 'completed';
      task.completionDate = new Date();
    }

    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email')
      .populate('assignedBy', 'name email');

    res.json(updatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Add comment to task
// @route   POST /api/tasks/:id/comments
// @access  Private
export const addComment = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user has access to this task
    const hasAccess =
      req.user.role === 'hr' ||
      task.assignedTo.toString() === req.user._id.toString() ||
      task.assignedBy.toString() === req.user._id.toString();

    if (!hasAccess) {
      return res.status(403).json({ message: 'Not authorized to comment on this task' });
    }

    const { comment } = req.body;

    task.comments.push({
      comment,
      commentedBy: req.user._id,
      commentedByName: req.user.name,
    });

    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate('comments.commentedBy', 'name email');

    res.json(updatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private (HR/Creator only)
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user has permission to delete
    const canDelete =
      req.user.role === 'hr' ||
      task.assignedBy.toString() === req.user._id.toString();

    if (!canDelete) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get task statistics
// @route   GET /api/tasks/stats/summary
// @access  Private
export const getTaskStats = async (req, res) => {
  try {
    const filter = {};

    // If user is not HR, only count their tasks
    if (req.user.role !== 'hr') {
      filter.$or = [
        { assignedTo: req.user._id },
        { assignedBy: req.user._id },
      ];
    }

    const totalTasks = await Task.countDocuments(filter);
    const pendingTasks = await Task.countDocuments({ ...filter, status: 'pending' });
    const inProgressTasks = await Task.countDocuments({ ...filter, status: 'in-progress' });
    const completedTasks = await Task.countDocuments({ ...filter, status: 'completed' });
    const overdueTasks = await Task.countDocuments({ ...filter, isOverdue: true });

    const tasksByPriority = await Task.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    const tasksByCategory = await Task.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
    ]);

    const avgCompletionTime = await Task.aggregate([
      { $match: { ...filter, status: 'completed' } },
      {
        $project: {
          completionTime: {
            $subtract: ['$completionDate', '$createdAt'],
          },
        },
      },
      {
        $group: {
          _id: null,
          avgTime: { $avg: '$completionTime' },
        },
      },
    ]);

    res.json({
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      overdueTasks,
      tasksByPriority,
      tasksByCategory,
      avgCompletionTimeInDays: avgCompletionTime[0]
        ? (avgCompletionTime[0].avgTime / (1000 * 60 * 60 * 24)).toFixed(2)
        : 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my tasks (assigned to me)
// @route   GET /api/tasks/my-tasks
// @access  Private
export const getMyTasks = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { assignedTo: req.user._id };

    if (status) {
      filter.status = status;
    }

    const tasks = await Task.find(filter)
      .populate('assignedBy', 'name email employeeId')
      .sort({ deadline: 1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
