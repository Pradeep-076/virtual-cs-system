const express = require('express');
const multer = require('multer');
const path = require('path');
const { auth } = require('../middleware/auth');
const File = require('../models/File');
const Class = require('../models/Class');

const router = express.Router();

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx|ppt|pptx|xls|xlsx|txt|jpg|jpeg|png|zip/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// Get all files for a class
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

    const files = await File.find({ class: req.params.classId })
      .populate('uploadedBy', 'firstName lastName role')
      .sort({ createdAt: -1 });

    res.json(files);
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ message: 'Failed to fetch files' });
  }
});

// Upload a file
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    const { classId, description } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const classData = await Class.findById(classId);

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Only teachers can upload files
    const isTeacher = classData.teacher.toString() === req.userId.toString();

    if (!isTeacher) {
      return res.status(403).json({ message: 'Only teachers can upload files' });
    }

    const file = new File({
      class: classId,
      uploadedBy: req.userId,
      fileName: req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      description
    });

    await file.save();
    await file.populate('uploadedBy', 'firstName lastName role');

    res.status(201).json(file);
  } catch (error) {
    console.error('Upload file error:', error);
    res.status(500).json({ message: 'Failed to upload file' });
  }
});

// Delete a file
router.delete('/:id', auth, async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Check if user is the uploader or teacher of the class
    const classData = await Class.findById(file.class);
    const isUploader = file.uploadedBy.toString() === req.userId.toString();
    const isTeacher = classData.teacher.toString() === req.userId.toString();

    if (!isUploader && !isTeacher) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await file.deleteOne();
    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ message: 'Failed to delete file' });
  }
});

module.exports = router;
