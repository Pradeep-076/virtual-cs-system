const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Class = require('../models/Class');
const { auth, isTeacher } = require('../middleware/auth');

// Mark attendance (AI or manual)
router.post('/mark', auth, async (req, res) => {
  try {
    const { classId, studentId, status, markedBy, confidence, faceDescriptor, sessionId } = req.body;

    // Check if attendance already marked for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const existingAttendance = await Attendance.findOne({
      class: classId,
      student: studentId || req.user.userId,
      date: { $gte: today },
      sessionId: sessionId
    });

    if (existingAttendance) {
      // Update existing attendance
      existingAttendance.status = status || 'present';
      existingAttendance.markedBy = markedBy || 'ai';
      existingAttendance.confidence = confidence || 0;
      if (faceDescriptor) {
        existingAttendance.faceDescriptor = faceDescriptor;
      }
      await existingAttendance.save();
      
      return res.json({
        message: 'Attendance updated',
        attendance: existingAttendance
      });
    }

    // Create new attendance record
    const attendance = new Attendance({
      class: classId,
      student: studentId || req.user.userId,
      status: status || 'present',
      markedBy: markedBy || 'ai',
      confidence: confidence || 0,
      faceDescriptor: faceDescriptor || [],
      sessionId: sessionId
    });

    await attendance.save();

    res.status(201).json({
      message: 'Attendance marked successfully',
      attendance
    });
  } catch (error) {
    console.error('Error marking attendance:', error);
    res.status(500).json({ message: 'Failed to mark attendance' });
  }
});

// Get attendance for a class
router.get('/class/:classId', auth, async (req, res) => {
  try {
    const { classId } = req.params;
    const { date, startDate, endDate } = req.query;

    let query = { class: classId };

    if (date) {
      const targetDate = new Date(date);
      targetDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);
      
      query.date = { $gte: targetDate, $lt: nextDay };
    } else if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'firstName lastName email studentId')
      .sort({ date: -1, timestamp: -1 });

    res.json(attendance);
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ message: 'Failed to fetch attendance' });
  }
});

// Get attendance for a student
router.get('/student/:studentId', auth, async (req, res) => {
  try {
    const { studentId } = req.params;
    const { classId } = req.query;

    let query = { student: studentId };
    if (classId) {
      query.class = classId;
    }

    const attendance = await Attendance.find(query)
      .populate('class', 'title subject')
      .sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    console.error('Error fetching student attendance:', error);
    res.status(500).json({ message: 'Failed to fetch attendance' });
  }
});

// Get attendance statistics
router.get('/stats/:classId', auth, async (req, res) => {
  try {
    const { classId } = req.params;

    const classData = await Class.findById(classId).populate('students', 'firstName lastName');
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const totalStudents = classData.students.length;
    const attendance = await Attendance.find({ class: classId });

    // Calculate statistics
    const stats = {
      totalStudents,
      totalSessions: [...new Set(attendance.map(a => a.sessionId))].length,
      averageAttendance: 0,
      presentCount: attendance.filter(a => a.status === 'present').length,
      absentCount: attendance.filter(a => a.status === 'absent').length,
      lateCount: attendance.filter(a => a.status === 'late').length,
      aiMarked: attendance.filter(a => a.markedBy === 'ai').length,
      manualMarked: attendance.filter(a => a.markedBy === 'teacher').length
    };

    if (stats.totalSessions > 0) {
      stats.averageAttendance = ((stats.presentCount / (totalStudents * stats.totalSessions)) * 100).toFixed(2);
    }

    res.json(stats);
  } catch (error) {
    console.error('Error fetching attendance stats:', error);
    res.status(500).json({ message: 'Failed to fetch statistics' });
  }
});

// Manual attendance marking by teacher
router.post('/manual', auth, isTeacher, async (req, res) => {
  try {
    const { classId, studentId, status, date } = req.body;

    const attendance = new Attendance({
      class: classId,
      student: studentId,
      status: status || 'present',
      markedBy: 'teacher',
      date: date || new Date()
    });

    await attendance.save();

    res.status(201).json({
      message: 'Attendance marked manually',
      attendance
    });
  } catch (error) {
    console.error('Error marking manual attendance:', error);
    res.status(500).json({ message: 'Failed to mark attendance' });
  }
});

// Delete attendance record
router.delete('/:id', auth, isTeacher, async (req, res) => {
  try {
    await Attendance.findByIdAndDelete(req.params.id);
    res.json({ message: 'Attendance record deleted' });
  } catch (error) {
    console.error('Error deleting attendance:', error);
    res.status(500).json({ message: 'Failed to delete attendance' });
  }
});

module.exports = router;
