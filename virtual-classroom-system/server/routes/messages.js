const express = require('express');
const { auth } = require('../middleware/auth');
const Message = require('../models/Message');
const Class = require('../models/Class');

const router = express.Router();

// Get all messages for a class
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

    const messages = await Message.find({ class: req.params.classId })
      .populate('sender', 'firstName lastName role')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Failed to fetch messages' });
  }
});

// Send a message
router.post('/', auth, async (req, res) => {
  try {
    const { classId, content, messageType } = req.body;

    const classData = await Class.findById(classId);

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if user has access
    const isTeacher = classData.teacher.toString() === req.userId.toString();
    const isStudent = classData.students.some(s => s.toString() === req.userId.toString());

    if (!isTeacher && !isStudent) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const message = new Message({
      class: classId,
      sender: req.userId,
      content,
      messageType: messageType || 'text'
    });

    await message.save();
    await message.populate('sender', 'firstName lastName role');

    res.status(201).json(message);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Failed to send message' });
  }
});

// Delete a message
router.delete('/:id', auth, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Only sender can delete
    if (message.sender.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await message.deleteOne();
    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ message: 'Failed to delete message' });
  }
});

module.exports = router;
