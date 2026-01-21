process.env.PORT = 8000; // Force the port to 8000
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');
const http = require('http');
const socketIO = require('socket.io');
const cron = require('node-cron');
const authRoutes = require('./routes/auth');
const classRoutes = require('./routes/classes');
const messageRoutes = require('./routes/messages');
const fileRoutes = require('./routes/files');
const assignmentRoutes = require('./routes/assignments');
const attendanceRoutes = require('./routes/attendance');
const classSessionRoutes = require('./routes/classSessions');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: ["http://localhost:3000", "http://172.3.1.135:3000"],
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/virtual-classroom')
.then(() => console.log('MongoDB connected successfully'))
.catch((err) => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/class-sessions', classSessionRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Virtual Classroom API is running' });
});

// Socket.IO for live classes
const liveClasses = new Map(); // Store active live classes

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Teacher starts live class
  socket.on('start-live-class', ({ classId, teacherName }) => {
    socket.join(`class-${classId}`);
    liveClasses.set(classId, {
      teacherId: socket.id,
      teacherName,
      students: [],
      questions: []
    });
    console.log(`Live class started for class ${classId} by ${teacherName}`);
  });

  // Student joins live class
  socket.on('join-live-class', ({ classId, studentName, studentId }) => {
    socket.join(`class-${classId}`);
    const liveClass = liveClasses.get(classId);
    if (liveClass) {
      liveClass.students.push({ socketId: socket.id, name: studentName, id: studentId });
      // Notify teacher about new student
      io.to(liveClass.teacherId).emit('student-joined', { name: studentName, count: liveClass.students.length });
      // Send existing questions to new student
      socket.emit('existing-questions', liveClass.questions);
    }
    console.log(`${studentName} joined live class ${classId}`);
  });

  // Student asks question
  socket.on('ask-question', ({ classId, question, studentName }) => {
    const liveClass = liveClasses.get(classId);
    if (liveClass) {
      const questionData = {
        id: Date.now(),
        question,
        studentName,
        timestamp: new Date().toISOString(),
        answered: false
      };
      liveClass.questions.push(questionData);
      // Broadcast question to everyone in the class
      io.to(`class-${classId}`).emit('new-question', questionData);
    }
  });

  // Teacher marks question as answered
  socket.on('mark-answered', ({ classId, questionId }) => {
    const liveClass = liveClasses.get(classId);
    if (liveClass) {
      const question = liveClass.questions.find(q => q.id === questionId);
      if (question) {
        question.answered = true;
        io.to(`class-${classId}`).emit('question-answered', questionId);
      }
    }
  });

  // End live class
  socket.on('end-live-class', ({ classId }) => {
    io.to(`class-${classId}`).emit('class-ended');
    liveClasses.delete(classId);
    console.log(`Live class ${classId} ended`);
  });

  // Extend class time
  socket.on('extend-class-time', ({ classId, extensionMinutes }) => {
    // Broadcast to all participants in the class
    io.to(`class-${classId}`).emit('class-time-extended', {
      classId,
      extensionMinutes,
      message: `Class time extended by ${extensionMinutes} minutes`
    });
    console.log(`Class ${classId} time extended by ${extensionMinutes} minutes`);
  });

  // WebRTC signaling handlers
  socket.on('webrtc-offer', ({ offer, to, from, roomId }) => {
    socket.to(to).emit('webrtc-offer', { offer, from, roomId });
  });

  socket.on('webrtc-answer', ({ answer, to, from, roomId }) => {
    socket.to(to).emit('webrtc-answer', { answer, from, roomId });
  });

  socket.on('webrtc-ice-candidate', ({ candidate, to, from, roomId }) => {
    socket.to(to).emit('webrtc-ice-candidate', { candidate, from, roomId });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    // Remove student from live classes
    liveClasses.forEach((liveClass, classId) => {
      const studentIndex = liveClass.students.findIndex(s => s.socketId === socket.id);
      if (studentIndex !== -1) {
        liveClass.students.splice(studentIndex, 1);
        io.to(liveClass.teacherId).emit('student-left', { count: liveClass.students.length });
      }
    });
  });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Server accessible at: http://172.3.1.135:${PORT}`);
  console.log(`Socket.IO server ready for live classes`);
});

// Import the auto-archive function from classes routes
const Class = require('./models/Class');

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
        
        // Notify all connected clients in the class that it has ended
        io.to(`class-${classData._id}`).emit('class-ended', {
          message: 'Class has ended and been archived',
          classId: classData._id
        });
      }
    }
  } catch (error) {
    console.error('Auto-archive error:', error);
  }
};

// Schedule auto-archiving to run every minute
cron.schedule('* * * * *', () => {
  autoArchiveClasses();
});

console.log('Auto-archiving scheduler started (runs every minute)');
