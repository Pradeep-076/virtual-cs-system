const express = require('express');
const { auth, isTeacher, isStudent } = require('../middleware/auth');
const Assignment = require('../models/Assignment');
const Class = require('../models/Class');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/assignments';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Get all assignments for a class
router.get('/class/:classId', auth, async (req, res) => {
  try {
    const classData = await Class.findById(req.params.classId);

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if user has access
    const isTeacher = classData.teacher.toString() === req.userId.toString();
    const isStudent = classData.students.some(s => s.toString() === req.userId.toString());

    if (!isTeacher && !isStudent) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const assignments = await Assignment.find({ class: req.params.classId })
      .populate('createdBy', 'firstName lastName')
      .populate('submissions.student', 'firstName lastName email studentId')
      .sort({ createdAt: -1 });

    res.json(assignments);
  } catch (error) {
    console.error('Get assignments error:', error);
    res.status(500).json({ message: 'Failed to fetch assignments' });
  }
});

// Get single assignment by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('createdBy', 'firstName lastName')
      .populate('submissions.student', 'firstName lastName email studentId');

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check if user has access
    const classData = await Class.findById(assignment.class);
    const isTeacher = classData.teacher.toString() === req.userId.toString();
    const isStudent = classData.students.some(s => s.toString() === req.userId.toString());

    if (!isTeacher && !isStudent) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(assignment);
  } catch (error) {
    console.error('Get assignment error:', error);
    res.status(500).json({ message: 'Failed to fetch assignment' });
  }
});

// Create assignment (Teacher only)
router.post('/', auth, isTeacher, async (req, res) => {
  try {
    const { classId, title, description, dueDate, totalPoints } = req.body;

    const classData = await Class.findOne({ _id: classId, teacher: req.userId });

    if (!classData) {
      return res.status(404).json({ message: 'Class not found or access denied' });
    }

    const assignment = new Assignment({
      class: classId,
      title,
      description,
      dueDate,
      totalPoints: totalPoints || 100,
      createdBy: req.userId
    });

    await assignment.save();
    await assignment.populate('createdBy', 'firstName lastName');

    res.status(201).json(assignment);
  } catch (error) {
    console.error('Create assignment error:', error);
    res.status(500).json({ message: 'Failed to create assignment' });
  }
});

// Submit assignment (Student only)
router.post('/:id/submit', auth, isStudent, upload.single('file'), async (req, res) => {
  try {
    const { content } = req.body;
    const fileUrl = req.file ? `/uploads/assignments/${req.file.filename}` : null;

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check if student is in the class
    const classData = await Class.findById(assignment.class);
    const isInClass = classData.students.some(s => s.toString() === req.userId.toString());

    if (!isInClass) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if already submitted
    const existingSubmission = assignment.submissions.find(
      s => s.student.toString() === req.userId.toString()
    );

    if (existingSubmission) {
      return res.status(400).json({ message: 'Assignment already submitted' });
    }

    assignment.submissions.push({
      student: req.userId,
      content,
      fileUrl,
      submittedAt: new Date()
    });

    await assignment.save();
    await assignment.populate('submissions.student', 'firstName lastName email studentId');

    res.json({ message: 'Assignment submitted successfully', assignment });
  } catch (error) {
    console.error('Submit assignment error:', error);
    res.status(500).json({ message: 'Failed to submit assignment' });
  }
});

// Grade assignment (Teacher only)
router.put('/:assignmentId/grade/:submissionId', auth, isTeacher, async (req, res) => {
  try {
    const { grade, feedback } = req.body;

    const assignment = await Assignment.findById(req.params.assignmentId);

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check if teacher owns the class
    const classData = await Class.findOne({ _id: assignment.class, teacher: req.userId });

    if (!classData) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const submission = assignment.submissions.id(req.params.submissionId);

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    submission.grade = grade;
    submission.feedback = feedback;

    await assignment.save();
    await assignment.populate('submissions.student', 'firstName lastName email studentId');

    res.json({ message: 'Assignment graded successfully', assignment });
  } catch (error) {
    console.error('Grade assignment error:', error);
    res.status(500).json({ message: 'Failed to grade assignment' });
  }
});

// Update assignment (Teacher only)
router.put('/:id', auth, isTeacher, async (req, res) => {
  try {
    const { title, description, dueDate, totalPoints } = req.body;

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check if teacher owns the class
    const classData = await Class.findOne({ _id: assignment.class, teacher: req.userId });

    if (!classData) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (title) assignment.title = title;
    if (description) assignment.description = description;
    if (dueDate) assignment.dueDate = dueDate;
    if (totalPoints) assignment.totalPoints = totalPoints;

    await assignment.save();
    await assignment.populate('createdBy', 'firstName lastName');

    res.json(assignment);
  } catch (error) {
    console.error('Update assignment error:', error);
    res.status(500).json({ message: 'Failed to update assignment' });
  }
});

// Delete assignment (Teacher only)
router.delete('/:id', auth, isTeacher, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check if teacher owns the class
    const classData = await Class.findOne({ _id: assignment.class, teacher: req.userId });

    if (!classData) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await assignment.deleteOne();
    res.json({ message: 'Assignment deleted successfully' });
  } catch (error) {
    console.error('Delete assignment error:', error);
    res.status(500).json({ message: 'Failed to delete assignment' });
  }
});

module.exports = router;
