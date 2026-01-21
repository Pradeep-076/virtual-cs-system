const mongoose = require('mongoose');

const classSessionSchema = new mongoose.Schema({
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
  joinTime: {
    type: Date,
    default: Date.now,
    required: true
  },
  leaveTime: {
    type: Date
  },
  duration: {
    type: Number // in minutes
  },
  faceDetectionData: [{
    timestamp: {
      type: Date,
      default: Date.now
    },
    faceDetected: {
      type: Boolean,
      default: false
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1
    },
    faceDescriptor: [Number], // Simple face descriptor array
    screenshotUrl: String // Optional screenshot for verification
  }],
  attendanceStatus: {
    type: String,
    enum: ['present', 'absent', 'late'],
    default: 'present'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ClassSession', classSessionSchema);
