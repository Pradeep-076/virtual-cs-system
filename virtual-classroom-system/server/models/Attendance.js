const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now,
    required: true
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late'],
    default: 'present'
  },
  markedBy: {
    type: String,
    enum: ['teacher', 'ai', 'student'],
    default: 'ai'
  },
  confidence: {
    type: Number,
    default: 0
  },
  faceDescriptor: {
    type: [Number],
    default: []
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  sessionId: {
    type: String
  },
  duration: {
    type: Number, // in minutes
    default: 0
  }
}, {
  timestamps: true
});

// Index for faster queries
attendanceSchema.index({ class: 1, student: 1, date: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
