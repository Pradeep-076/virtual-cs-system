// Mock API using localStorage for local development without backend

const STORAGE_KEYS = {
  CLASSES: 'mock_classes',
  MESSAGES: 'mock_messages',
  FILES: 'mock_files',
  ASSIGNMENTS: 'mock_assignments',
  SUBMISSIONS: 'mock_submissions',
  ATTENDANCE: 'mock_attendance',
  USERS: 'mock_users',
};

// Helper to get all data from localStorage
const getStore = (key, defaultValue = []) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
};

// Helper to save data to localStorage
const setStore = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Generate unique ID
const generateId = () => '_' + Math.random().toString(36).substr(2, 9);

export const mockAuthAPI = {
  login: (credentials) => 
    Promise.resolve({
      data: {
        token: 'mock-token-' + Date.now(),
        user: {
          id: generateId(),
          email: credentials.email,
          firstName: 'Mock',
          lastName: 'User',
          role: credentials.role,
          department: 'Testing'
        }
      }
    }),
  register: (userData) =>
    Promise.resolve({
      data: {
        token: 'mock-token-' + Date.now(),
        user: {
          id: generateId(),
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          role: userData.role,
          department: userData.department || 'Testing'
        }
      }
    }),
};

export const mockClassAPI = {
  createClass: (classData) => {
    const classes = getStore(STORAGE_KEYS.CLASSES);
    const newClass = {
      _id: generateId(),
      ...classData,
      createdAt: new Date().toISOString(),
      students: [],
    };
    classes.push(newClass);
    setStore(STORAGE_KEYS.CLASSES, classes);
    return Promise.resolve({ data: newClass });
  },
  
  getTeacherClasses: () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const classes = getStore(STORAGE_KEYS.CLASSES);
    const teacherClasses = classes.filter(c => c.teacherId === user.id);
    return Promise.resolve({ data: teacherClasses });
  },
  
  getStudentClasses: () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const classes = getStore(STORAGE_KEYS.CLASSES);
    const studentClasses = classes.filter(c => c.students.includes(user.id));
    return Promise.resolve({ data: studentClasses });
  },
  
  getClass: (id) => {
    const classes = getStore(STORAGE_KEYS.CLASSES);
    const classData = classes.find(c => c._id === id);
    return classData 
      ? Promise.resolve({ data: classData })
      : Promise.reject({ response: { status: 404 } });
  },
  
  joinClass: (classCode) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const classes = getStore(STORAGE_KEYS.CLASSES);
    const classData = classes.find(c => c.classCode === classCode);
    
    if (!classData) {
      return Promise.reject({ response: { data: { message: 'Invalid class code' } } });
    }
    
    if (!classData.students.includes(user.id)) {
      classData.students.push(user.id);
      setStore(STORAGE_KEYS.CLASSES, classes);
    }
    
    return Promise.resolve({ data: classData });
  },
  
  updateClass: (id, classData) => {
    const classes = getStore(STORAGE_KEYS.CLASSES);
    const index = classes.findIndex(c => c._id === id);
    if (index === -1) return Promise.reject({ response: { status: 404 } });
    
    classes[index] = { ...classes[index], ...classData };
    setStore(STORAGE_KEYS.CLASSES, classes);
    return Promise.resolve({ data: classes[index] });
  },
  
  deleteClass: (id) => {
    const classes = getStore(STORAGE_KEYS.CLASSES);
    const index = classes.findIndex(c => c._id === id);
    if (index === -1) return Promise.reject({ response: { status: 404 } });
    
    classes.splice(index, 1);
    setStore(STORAGE_KEYS.CLASSES, classes);
    return Promise.resolve({ data: { message: 'Class deleted' } });
  },
  
  removeStudent: (classId, studentId) => {
    const classes = getStore(STORAGE_KEYS.CLASSES);
    const classData = classes.find(c => c._id === classId);
    if (!classData) return Promise.reject({ response: { status: 404 } });
    
    classData.students = classData.students.filter(s => s !== studentId);
    setStore(STORAGE_KEYS.CLASSES, classes);
    return Promise.resolve({ data: { message: 'Student removed' } });
  },
  
  cancelClass: (id, data) => {
    const classes = getStore(STORAGE_KEYS.CLASSES);
    const classData = classes.find(c => c._id === id);
    if (!classData) return Promise.reject({ response: { status: 404 } });
    
    classData.isCancelled = true;
    classData.cancellationReason = data.reason;
    setStore(STORAGE_KEYS.CLASSES, classes);
    return Promise.resolve({ data: classData });
  },
  
  reactivateClass: (id) => {
    const classes = getStore(STORAGE_KEYS.CLASSES);
    const classData = classes.find(c => c._id === id);
    if (!classData) return Promise.reject({ response: { status: 404 } });
    
    classData.isCancelled = false;
    setStore(STORAGE_KEYS.CLASSES, classes);
    return Promise.resolve({ data: classData });
  },
};

export const mockMessageAPI = {
  getMessages: (classId) => {
    const messages = getStore(STORAGE_KEYS.MESSAGES);
    const classMessages = messages.filter(m => m.classId === classId);
    return Promise.resolve({ data: classMessages });
  },
  
  sendMessage: (messageData) => {
    const messages = getStore(STORAGE_KEYS.MESSAGES);
    const newMessage = {
      _id: generateId(),
      ...messageData,
      createdAt: new Date().toISOString(),
    };
    messages.push(newMessage);
    setStore(STORAGE_KEYS.MESSAGES, messages);
    return Promise.resolve({ data: newMessage });
  },
};

export const mockFileAPI = {
  getFiles: (classId) => {
    const files = getStore(STORAGE_KEYS.FILES);
    const classFiles = files.filter(f => f.classId === classId);
    return Promise.resolve({ data: classFiles });
  },
  
  uploadFile: (formData) => {
    const files = getStore(STORAGE_KEYS.FILES);
    const fileName = formData.get('file').name;
    const classId = formData.get('classId');
    
    const newFile = {
      _id: generateId(),
      filename: fileName,
      classId,
      uploadedBy: JSON.parse(localStorage.getItem('user') || '{}').id,
      uploadedAt: new Date().toISOString(),
      fileSize: formData.get('file').size,
    };
    files.push(newFile);
    setStore(STORAGE_KEYS.FILES, files);
    return Promise.resolve({ data: newFile });
  },
  
  deleteFile: (id) => {
    const files = getStore(STORAGE_KEYS.FILES);
    const index = files.findIndex(f => f._id === id);
    if (index === -1) return Promise.reject({ response: { status: 404 } });
    
    files.splice(index, 1);
    setStore(STORAGE_KEYS.FILES, files);
    return Promise.resolve({ data: { message: 'File deleted' } });
  },
};

export const mockAssignmentAPI = {
  getAssignments: (classId) => {
    const assignments = getStore(STORAGE_KEYS.ASSIGNMENTS);
    const classAssignments = assignments.filter(a => a.classId === classId);
    return Promise.resolve({ data: classAssignments });
  },
  
  createAssignment: (assignmentData) => {
    const assignments = getStore(STORAGE_KEYS.ASSIGNMENTS);
    const newAssignment = {
      _id: generateId(),
      ...assignmentData,
      createdAt: new Date().toISOString(),
      submissions: [],
    };
    assignments.push(newAssignment);
    setStore(STORAGE_KEYS.ASSIGNMENTS, assignments);
    return Promise.resolve({ data: newAssignment });
  },
  
  submitAssignment: (id, submissionData) => {
    const assignments = getStore(STORAGE_KEYS.ASSIGNMENTS);
    const assignment = assignments.find(a => a._id === id);
    if (!assignment) return Promise.reject({ response: { status: 404 } });
    
    const newSubmission = {
      _id: generateId(),
      assignmentId: id,
      ...submissionData,
      submittedAt: new Date().toISOString(),
      grade: null,
      feedback: '',
    };
    
    if (!assignment.submissions) assignment.submissions = [];
    assignment.submissions.push(newSubmission);
    setStore(STORAGE_KEYS.ASSIGNMENTS, assignments);
    return Promise.resolve({ data: newSubmission });
  },
  
  gradeAssignment: (assignmentId, submissionId, gradeData) => {
    const assignments = getStore(STORAGE_KEYS.ASSIGNMENTS);
    const assignment = assignments.find(a => a._id === assignmentId);
    if (!assignment) return Promise.reject({ response: { status: 404 } });
    
    const submission = assignment.submissions.find(s => s._id === submissionId);
    if (!submission) return Promise.reject({ response: { status: 404 } });
    
    submission.grade = gradeData.grade;
    submission.feedback = gradeData.feedback;
    setStore(STORAGE_KEYS.ASSIGNMENTS, assignments);
    return Promise.resolve({ data: submission });
  },
  
  updateAssignment: (id, assignmentData) => {
    const assignments = getStore(STORAGE_KEYS.ASSIGNMENTS);
    const index = assignments.findIndex(a => a._id === id);
    if (index === -1) return Promise.reject({ response: { status: 404 } });
    
    assignments[index] = { ...assignments[index], ...assignmentData };
    setStore(STORAGE_KEYS.ASSIGNMENTS, assignments);
    return Promise.resolve({ data: assignments[index] });
  },
  
  deleteAssignment: (id) => {
    const assignments = getStore(STORAGE_KEYS.ASSIGNMENTS);
    const index = assignments.findIndex(a => a._id === id);
    if (index === -1) return Promise.reject({ response: { status: 404 } });
    
    assignments.splice(index, 1);
    setStore(STORAGE_KEYS.ASSIGNMENTS, assignments);
    return Promise.resolve({ data: { message: 'Assignment deleted' } });
  },
};

export const mockAttendanceAPI = {
  markAttendance: (attendanceData) => {
    const attendance = getStore(STORAGE_KEYS.ATTENDANCE);
    const newRecord = {
      _id: generateId(),
      ...attendanceData,
      markedAt: new Date().toISOString(),
    };
    attendance.push(newRecord);
    setStore(STORAGE_KEYS.ATTENDANCE, attendance);
    return Promise.resolve({ data: newRecord });
  },
  
  getClassAttendance: (classId, params) => {
    const attendance = getStore(STORAGE_KEYS.ATTENDANCE);
    const classAttendance = attendance.filter(a => a.classId === classId);
    return Promise.resolve({ data: classAttendance });
  },
  
  getStudentAttendance: (studentId, classId) => {
    const attendance = getStore(STORAGE_KEYS.ATTENDANCE);
    const studentAttendance = attendance.filter(a => a.studentId === studentId && a.classId === classId);
    return Promise.resolve({ data: studentAttendance });
  },
  
  getAttendanceStats: (classId) => {
    const attendance = getStore(STORAGE_KEYS.ATTENDANCE);
    const classAttendance = attendance.filter(a => a.classId === classId);
    return Promise.resolve({ data: { total: classAttendance.length } });
  },
  
  markManualAttendance: (attendanceData) => {
    const attendance = getStore(STORAGE_KEYS.ATTENDANCE);
    const newRecord = {
      _id: generateId(),
      ...attendanceData,
      markedAt: new Date().toISOString(),
      isManual: true,
    };
    attendance.push(newRecord);
    setStore(STORAGE_KEYS.ATTENDANCE, attendance);
    return Promise.resolve({ data: newRecord });
  },
  
  deleteAttendance: (id) => {
    const attendance = getStore(STORAGE_KEYS.ATTENDANCE);
    const index = attendance.findIndex(a => a._id === id);
    if (index === -1) return Promise.reject({ response: { status: 404 } });
    
    attendance.splice(index, 1);
    setStore(STORAGE_KEYS.ATTENDANCE, attendance);
    return Promise.resolve({ data: { message: 'Attendance deleted' } });
  },
};
