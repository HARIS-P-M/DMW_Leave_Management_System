import ServiceTicket from '../models/ServiceTicket.js';
import Employee from '../models/Employee.js';

// @desc    Create new service ticket
// @route   POST /api/service-tickets
// @access  Private
export const createServiceTicket = async (req, res) => {
  try {
    console.log('=== Creating Service Ticket ===');
    console.log('Request body:', req.body);
    console.log('Request files:', req.files);
    console.log('User:', req.user);

    const {
      customerName,
      customerEmail,
      customerPhone,
      machineModel,
      machineSerialNumber,
      issueTitle,
      issueDescription,
      priority,
    } = req.body;

    // Get customer info from authenticated user
    const customerId = req.user._id;

    // Handle uploaded files
    const mediaFiles = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        mediaFiles.push({
          filename: file.originalname,
          mimetype: file.mimetype,
          size: file.size,
          url: `/uploads/service-tickets/${file.filename}`,
        });
      });
    }

    console.log('Creating ticket with data:', {
      customerId,
      customerName: customerName || req.user.name,
      customerEmail: customerEmail || req.user.email,
      customerPhone: customerPhone || req.user.phoneNumber,
      machineModel,
      machineSerialNumber,
      issueTitle,
      issueDescription,
      priority: priority || 'medium',
      mediaFiles,
    });

    const ticket = await ServiceTicket.create({
      customerId,
      customerName: customerName || req.user.name,
      customerEmail: customerEmail || req.user.email,
      customerPhone: customerPhone || req.user.phoneNumber,
      machineModel,
      machineSerialNumber,
      issueTitle,
      issueDescription,
      priority: priority || 'medium',
      mediaFiles,
      statusHistory: [{
        status: 'open',
        changedBy: customerId,
        note: 'Ticket created',
      }],
    });

    console.log('Ticket created successfully:', ticket);
    res.status(201).json(ticket);
  } catch (error) {
    console.error('Error creating ticket:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all service tickets
// @route   GET /api/service-tickets
// @access  Private
export const getAllServiceTickets = async (req, res) => {
  try {
    const { status, priority, assignedEngineer } = req.query;
    const filter = {};

    // If user is not HR or Manager, only show their tickets
    if (req.user.role !== 'hr' && req.user.role !== 'manager') {
      filter.customerId = req.user._id;
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedEngineer) filter.assignedEngineer = assignedEngineer;

    const tickets = await ServiceTicket.find(filter)
      .populate('customerId', 'name email phoneNumber')
      .populate('assignedEngineer', 'name email phoneNumber designation')
      .sort({ createdAt: -1 });

    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get service ticket by ID
// @route   GET /api/service-tickets/:id
// @access  Private
export const getServiceTicketById = async (req, res) => {
  try {
    const ticket = await ServiceTicket.findById(req.params.id)
      .populate('customerId', 'name email phoneNumber')
      .populate('assignedEngineer', 'name email phoneNumber designation')
      .populate('statusHistory.changedBy', 'name');

    if (!ticket) {
      return res.status(404).json({ message: 'Service ticket not found' });
    }

    // Check if user has access to this ticket
    if (req.user.role !== 'hr' && req.user.role !== 'manager' && ticket.customerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this ticket' });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update service ticket
// @route   PUT /api/service-tickets/:id
// @access  Private (HR only)
export const updateServiceTicket = async (req, res) => {
  try {
    const ticket = await ServiceTicket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Service ticket not found' });
    }

    const {
      status,
      assignedEngineer,
      estimatedRepairTime,
      actualRepairTime,
      repairNotes,
      resolutionDetails,
      priority,
    } = req.body;

    // Track status change
    if (status && status !== ticket.status) {
      ticket.statusHistory.push({
        status,
        changedBy: req.user._id,
        note: req.body.statusNote || `Status changed to ${status}`,
      });
      ticket.status = status;
    }

    if (assignedEngineer) {
      const engineer = await Employee.findById(assignedEngineer);
      if (engineer) {
        ticket.assignedEngineer = assignedEngineer;
        ticket.engineerName = engineer.name;
        if (ticket.status === 'open') {
          ticket.status = 'assigned';
          ticket.statusHistory.push({
            status: 'assigned',
            changedBy: req.user._id,
            note: `Assigned to ${engineer.name}`,
          });
        }
      }
    }

    if (estimatedRepairTime) ticket.estimatedRepairTime = estimatedRepairTime;
    if (actualRepairTime) ticket.actualRepairTime = actualRepairTime;
    if (repairNotes) ticket.repairNotes = repairNotes;
    if (resolutionDetails) ticket.resolutionDetails = resolutionDetails;
    if (priority) ticket.priority = priority;

    await ticket.save();

    const updatedTicket = await ServiceTicket.findById(ticket._id)
      .populate('customerId', 'name email phoneNumber')
      .populate('assignedEngineer', 'name email phoneNumber designation');

    res.json(updatedTicket);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Add media files to ticket
// @route   POST /api/service-tickets/:id/media
// @access  Private
export const addMediaToTicket = async (req, res) => {
  try {
    const ticket = await ServiceTicket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Service ticket not found' });
    }

    // Check if user has access to this ticket
    if (req.user.role !== 'hr' && req.user.role !== 'manager' && ticket.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this ticket' });
    }

    const { filename, mimetype, size, url } = req.body;

    ticket.mediaFiles.push({
      filename,
      mimetype,
      size,
      url,
    });

    await ticket.save();
    res.json(ticket);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Submit customer feedback
// @route   POST /api/service-tickets/:id/feedback
// @access  Private
export const submitFeedback = async (req, res) => {
  try {
    const ticket = await ServiceTicket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Service ticket not found' });
    }

    // Check if user is the customer
    if (ticket.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to submit feedback for this ticket' });
    }

    const { rating, comment } = req.body;

    ticket.customerFeedback = {
      rating,
      comment,
      submittedAt: new Date(),
    };

    await ticket.save();
    res.json(ticket);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete service ticket
// @route   DELETE /api/service-tickets/:id
// @access  Private (HR only)
export const deleteServiceTicket = async (req, res) => {
  try {
    const ticket = await ServiceTicket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Service ticket not found' });
    }

    await ticket.deleteOne();
    res.json({ message: 'Service ticket deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get ticket statistics
// @route   GET /api/service-tickets/stats
// @access  Private (HR only)
export const getTicketStats = async (req, res) => {
  try {
    const totalTickets = await ServiceTicket.countDocuments();
    const openTickets = await ServiceTicket.countDocuments({ status: 'open' });
    const inProgressTickets = await ServiceTicket.countDocuments({ status: 'in-progress' });
    const resolvedTickets = await ServiceTicket.countDocuments({ status: 'resolved' });
    const closedTickets = await ServiceTicket.countDocuments({ status: 'closed' });

    const ticketsByPriority = await ServiceTicket.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    const avgResolutionTime = await ServiceTicket.aggregate([
      {
        $match: { status: 'closed' },
      },
      {
        $project: {
          resolutionTime: {
            $subtract: ['$updatedAt', '$createdAt'],
          },
        },
      },
      {
        $group: {
          _id: null,
          avgTime: { $avg: '$resolutionTime' },
        },
      },
    ]);

    res.json({
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets,
      closedTickets,
      ticketsByPriority,
      avgResolutionTimeInHours: avgResolutionTime[0] ? avgResolutionTime[0].avgTime / (1000 * 60 * 60) : 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
