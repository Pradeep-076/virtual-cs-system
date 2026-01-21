const express = require('express');
const { auth, isTeacher, isStudent } = require('../middleware/auth');
const Class = require('../models/Class');
const User = require('../models/User');

const router = express.Router();

// Generate unique class code in format: ABC123 (3 letters + 3 numbers)
const generateClassCode = () => {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  
  let code = '';
  
  // Generate 3 random letters
  for (let i = 0; i < 3; i++) {
    code += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  
  // Generate 3 random numbers
  for (let i = 0; i < 3; i++) {
    code += numbers.charAt(Math.floor(Math.random() * numbers.length));
  }
  
  return code;
};

// Create a new class (Teacher only)
router.post('/', auth, isTeacher, async (req, res) => {
  try {
    const { title, description, subject, schedule, endDate, endTime } = req.body;

    // Validate required fields
    if (!title || !subject || !endDate || !endTime) {
      return res.status(400).json({ 
        message: 'Missing required fields: title, subject, endDate, and endTime are required' 
      });
    }

    // Validate date and time format
    const endDateObj = new Date(endDate);
    if (isNaN(endDateObj.getTime())) {
      return res.status(400).json({ 
        message: 'Invalid endDate format. Please provide a valid date.' 
      });
    }

    // Validate time format (HH:MM)
    const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(endTime)) {
      return res.status(400).json({ 
        message: 'Invalid endTime format. Please provide time in HH:MM format.' 
      });
    }

    // Set end date and time
    const endDateTime = new Date(endDate);
    const [hours, minutes] = endTime.split(':').map(Number);
    endDateTime.setHours(hours, minutes, 0, 0);

    const classCode = generateClassCode();

    const newClass = new Class({
      title,
      description,
      subject,
      teacher: req.userId,
      classCode,
      schedule,
      endDate: endDateTime,
      endTime
    });

    await newClass.save();
    await newClass.populate('teacher', 'firstName lastName email');

    res.status(201).json(newClass);
  } catch (error) {
    console.error('Create class error:', error);
    res.status(500).json({ message: 'Failed to create class' });
  }
});

// Auto-archive classes that have ended
const autoArchiveClasses = async () => {
  try {
    const now = new Date();
    
    // Get all active classes that have an end date and time
    const activeClasses = await Class.find({ 
      isActive: true,
      isArchived: false,
      endDate: { $exists: true },
      endTime: { $exists: true }
    });

    for (const classData of activeClasses) {
      // Combine endDate and endTime to create a complete end datetime
      const endDate = new Date(classData.endDate);
      const endTime = classData.endTime; // Format: "HH:MM"
      
      if (endTime) {
        const [hours, minutes] = endTime.split(':').map(Number);
        endDate.setHours(hours, minutes, 0, 0);
      }

      // If class end time has passed, archive it
      if (now > endDate) {
        await Class.findByIdAndUpdate(classData._id, {
          isActive: false,
          isArchived: true,
          archivedAt: now
        });
        console.log(`Auto-archived class: ${classData.title} (ended at ${endDate})`);
      }
    }
  } catch (error) {
    console.error('Auto-archive error:', error);
  }
};

// Get all classes for teacher
router.get('/teacher', auth, isTeacher, async (req, res) => {
  try {
    // Auto-archive expired classes
    await autoArchiveClasses();
    
    const classes = await Class.find({ 
      teacher: req.userId,
      isArchived: false 
    })
      .populate('teacher', 'firstName lastName email')
      .populate('students', 'firstName lastName email studentId')
      .sort({ createdAt: -1 });

    res.json(classes);
  } catch (error) {
    console.error('Get teacher classes error:', error);
    res.status(500).json({ message: 'Failed to fetch classes' });
  }
});

// Get all classes for student
router.get('/student', auth, isStudent, async (req, res) => {
  try {
    // Auto-archive expired classes
    await autoArchiveClasses();
    
    const classes = await Class.find({ 
      students: req.userId,
      isArchived: false 
    })
      .populate('teacher', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(classes);
  } catch (error) {
    console.error('Get student classes error:', error);
    res.status(500).json({ message: 'Failed to fetch classes' });
  }
});

// Get single class details
router.get('/:id', auth, async (req, res) => {
  try {
    const classData = await Class.findById(req.params.id)
      .populate('teacher', 'firstName lastName email')
      .populate('students', 'firstName lastName email studentId');

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if user has access to this class
    const isTeacher = classData.teacher._id.toString() === req.userId.toString();
    const isStudent = classData.students.some(s => s._id.toString() === req.userId.toString());

    if (!isTeacher && !isStudent) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(classData);
  } catch (error) {
    console.error('Get class error:', error);
    res.status(500).json({ message: 'Failed to fetch class' });
  }
});

// Join class with code (Student only)
router.post('/join', auth, isStudent, async (req, res) => {
  try {
    const { classCode } = req.body;

    const classData = await Class.findOne({ classCode })
      .populate('teacher', 'firstName lastName email');

    if (!classData) {
      return res.status(404).json({ message: 'Class not found with this code' });
    }

    // Check if student already joined
    if (classData.students.includes(req.userId)) {
      return res.status(400).json({ message: 'You have already joined this class' });
    }

    // Check if class has reached 100 student limit
    if (classData.students.length >= 100) {
      return res.status(400).json({ message: 'Class has reached maximum capacity of 100 students' });
    }

    classData.students.push(req.userId);
    await classData.save();

    res.json({ message: 'Successfully joined class', class: classData });
  } catch (error) {
    console.error('Join class error:', error);
    res.status(500).json({ message: 'Failed to join class' });
  }
});

// Update class (Teacher only)
router.put('/:id', auth, isTeacher, async (req, res) => {
  try {
    const { title, description, subject, schedule } = req.body;

    const classData = await Class.findOne({ _id: req.params.id, teacher: req.userId });

    if (!classData) {
      return res.status(404).json({ message: 'Class not found or access denied' });
    }

    if (title) classData.title = title;
    if (description) classData.description = description;
    if (subject) classData.subject = subject;
    if (schedule) classData.schedule = schedule;

    await classData.save();
    await classData.populate('teacher', 'firstName lastName email');
    await classData.populate('students', 'firstName lastName email studentId');

    res.json(classData);
  } catch (error) {
    console.error('Update class error:', error);
    res.status(500).json({ message: 'Failed to update class' });
  }
});

// Delete class (Teacher only)
router.delete('/:id', auth, isTeacher, async (req, res) => {
  try {
    const classData = await Class.findOneAndDelete({ _id: req.params.id, teacher: req.userId });

    if (!classData) {
      return res.status(404).json({ message: 'Class not found or access denied' });
    }

    res.json({ message: 'Class deleted successfully' });
  } catch (error) {
    console.error('Delete class error:', error);
    res.status(500).json({ message: 'Failed to delete class' });
  }
});

// Remove student from class (Teacher only)
router.delete('/:id/students/:studentId', auth, isTeacher, async (req, res) => {
  try {
    const classData = await Class.findOne({ _id: req.params.id, teacher: req.userId });

    if (!classData) {
      return res.status(404).json({ message: 'Class not found or access denied' });
    }

    classData.students = classData.students.filter(
      s => s.toString() !== req.params.studentId
    );

    await classData.save();
    await classData.populate('students', 'firstName lastName email studentId');

    res.json({ message: 'Student removed successfully', students: classData.students });
  } catch (error) {
    console.error('Remove student error:', error);
    res.status(500).json({ message: 'Failed to remove student' });
  }
});

// Cancel class (Teacher only) - with deadline check
router.post('/:id/cancel', auth, isTeacher, async (req, res) => {
  try {
    const { reason, cancellationDeadline } = req.body;
    const classData = await Class.findOne({ _id: req.params.id, teacher: req.userId });

    if (!classData) {
      return res.status(404).json({ message: 'Class not found or access denied' });
    }

    if (classData.isCancelled) {
      return res.status(400).json({ message: 'Class is already cancelled' });
    }

    // Check if cancellation deadline has passed
    if (classData.cancellationDeadline) {
      const now = new Date();
      const deadline = new Date(classData.cancellationDeadline);
      
      if (now > deadline) {
        return res.status(403).json({ 
          message: 'Cannot cancel class. Cancellation deadline has passed.',
          deadline: deadline
        });
      }
    }

    // If startDate exists, check if it's too close to cancel
    if (classData.startDate) {
      const now = new Date();
      const startDate = new Date(classData.startDate);
      const hoursUntilStart = (startDate - now) / (1000 * 60 * 60);
      
      // Cannot cancel if less than 2 hours before start
      if (hoursUntilStart < 2 && hoursUntilStart > 0) {
        return res.status(403).json({ 
          message: 'Cannot cancel class less than 2 hours before start time.',
          startDate: startDate
        });
      }
    }

    classData.isCancelled = true;
    classData.cancelledAt = new Date();
    classData.cancelledBy = req.userId;
    classData.cancellationReason = reason || 'No reason provided';
    classData.isActive = false;

    await classData.save();
    await classData.populate('teacher', 'firstName lastName email');

    res.json({ 
      message: 'Class cancelled successfully',
      class: classData
    });
  } catch (error) {
    console.error('Cancel class error:', error);
    res.status(500).json({ message: 'Failed to cancel class' });
  }
});

// Reactivate cancelled class (Teacher only)
router.post('/:id/reactivate', auth, isTeacher, async (req, res) => {
  try {
    const classData = await Class.findOne({ _id: req.params.id, teacher: req.userId });

    if (!classData) {
      return res.status(404).json({ message: 'Class not found or access denied' });
    }

    if (!classData.isCancelled) {
      return res.status(400).json({ message: 'Class is not cancelled' });
    }

    classData.isCancelled = false;
    classData.cancelledAt = null;
    classData.cancelledBy = null;
    classData.cancellationReason = null;
    classData.isActive = true;

    await classData.save();
    await classData.populate('teacher', 'firstName lastName email');

    res.json({ 
      message: 'Class reactivated successfully',
      class: classData
    });
  } catch (error) {
    console.error('Reactivate class error:', error);
    res.status(500).json({ message: 'Failed to reactivate class' });
  }
});

// Extend class time (Teacher only)
router.post('/:id/extend', auth, isTeacher, async (req, res) => {
  try {
    const { extensionMinutes } = req.body;
    const classData = await Class.findOne({ _id: req.params.id, teacher: req.userId });

    if (!classData) {
      return res.status(404).json({ message: 'Class not found or access denied' });
    }

    if (!classData.isActive || classData.isArchived) {
      return res.status(400).json({ message: 'Cannot extend time for inactive or archived class' });
    }

    // Validate extension minutes
    if (!extensionMinutes || extensionMinutes < 5 || extensionMinutes > 120) {
      return res.status(400).json({ 
        message: 'Extension time must be between 5 and 120 minutes' 
      });
    }

    // Calculate new end time
    const currentEndTime = new Date(classData.endDate);
    const endTime = classData.endTime; // Format: "HH:MM"
    
    if (endTime) {
      const [hours, minutes] = endTime.split(':').map(Number);
      currentEndTime.setHours(hours, minutes, 0, 0);
    }

    // Add extension minutes
    const newEndTime = new Date(currentEndTime.getTime() + extensionMinutes * 60 * 1000);
    
    // Update class with new end time
    classData.endDate = newEndTime;
    classData.endTime = newEndTime.toTimeString().slice(0, 5); // HH:MM format

    await classData.save();
    await classData.populate('teacher', 'firstName lastName email');

    res.json({ 
      message: `Class time extended by ${extensionMinutes} minutes`,
      class: classData,
      newEndTime: classData.endTime
    });
  } catch (error) {
    console.error('Extend class time error:', error);
    res.status(500).json({ message: 'Failed to extend class time' });
  }
});

// Delete a class (Teacher only)
router.delete('/:id', auth, isTeacher, async (req, res) => {
  try {
    const classId = req.params.id;
    const userId = req.userId;

    // Find the class and verify ownership
    const classData = await Class.findOne({ _id: classId, teacher: userId });
    
    if (!classData) {
      return res.status(404).json({ message: 'Class not found or you are not the teacher' });
    }

    // Check if class is currently active (live)
    if (classData.isActive) {
      return res.status(400).json({ 
        message: 'Cannot delete an active class. Please end the live class first.' 
      });
    }

    // Delete the class
    await Class.findByIdAndDelete(classId);

    res.json({ message: 'Class deleted successfully' });
  } catch (error) {
    console.error('Delete class error:', error);
    res.status(500).json({ message: 'Failed to delete class' });
  }
});

module.exports = router;
