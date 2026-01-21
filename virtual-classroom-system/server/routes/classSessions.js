const express = require('express');
const router = express.Router();
const ClassSession = require('../models/ClassSession');
const { auth } = require('../middleware/auth');

// Join class - record join time
router.post('/join', auth, async (req, res) => {
  try {
    const { classId } = req.body;
    const userId = req.userId;

    // Check if student already has an active session
    const existingSession = await ClassSession.findOne({
      class: classId,
      student: userId,
      isActive: true,
      leaveTime: null
    });

    if (existingSession) {
      return res.status(400).json({ message: 'Student already in class' });
    }

    // Create new session
    const session = new ClassSession({
      class: classId,
      student: userId,
      joinTime: new Date(),
      attendanceStatus: 'present'
    });

    await session.save();
    await session.populate('student', 'firstName lastName email');

    res.status(201).json({ 
      message: 'Class joined successfully',
      session 
    });
  } catch (error) {
    console.error('Join class error:', error);
    res.status(500).json({ message: 'Failed to join class' });
  }
});

// Leave class - record leave time and calculate duration
router.post('/leave', auth, async (req, res) => {
  try {
    const { classId } = req.body;
    const userId = req.userId;

    const session = await ClassSession.findOne({
      class: classId,
      student: userId,
      isActive: true,
      leaveTime: null
    });

    if (!session) {
      return res.status(404).json({ message: 'No active session found' });
    }

    // Update leave time and calculate duration
    const leaveTime = new Date();
    const duration = Math.round((leaveTime - session.joinTime) / (1000 * 60)); // in minutes

    session.leaveTime = leaveTime;
    session.duration = duration;
    session.isActive = false;

    await session.save();

    res.json({ 
      message: 'Class left successfully',
      session,
      duration 
    });
  } catch (error) {
    console.error('Leave class error:', error);
    res.status(500).json({ message: 'Failed to leave class' });
  }
});

// Store face detection data
router.post('/face-detection', auth, async (req, res) => {
  try {
    const { classId, faceDetected, confidence, faceDescriptor } = req.body;
    const userId = req.userId;

    const session = await ClassSession.findOne({
      class: classId,
      student: userId,
      isActive: true
    });

    if (!session) {
      return res.status(404).json({ message: 'No active session found' });
    }

    // Add face detection data
    session.faceDetectionData.push({
      timestamp: new Date(),
      faceDetected,
      confidence,
      faceDescriptor
    });

    await session.save();

    res.json({ 
      message: 'Face detection data stored successfully',
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Face detection error:', error);
    res.status(500).json({ message: 'Failed to store face detection data' });
  }
});

// Get session data for a class
router.get('/class/:classId', auth, async (req, res) => {
  try {
    const { classId } = req.params;
    
    const sessions = await ClassSession.find({ class: classId })
      .populate('student', 'firstName lastName email')
      .sort({ joinTime: 1 });

    res.json(sessions);
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ message: 'Failed to get session data' });
  }
});

// Get student's session data
router.get('/student/:classId', auth, async (req, res) => {
  try {
    const { classId } = req.params;
    const userId = req.userId;
    
    const sessions = await ClassSession.find({ 
      class: classId, 
      student: userId 
    }).sort({ joinTime: -1 });

    res.json(sessions);
  } catch (error) {
    console.error('Get student sessions error:', error);
    res.status(500).json({ message: 'Failed to get session data' });
  }
});

module.exports = router;
