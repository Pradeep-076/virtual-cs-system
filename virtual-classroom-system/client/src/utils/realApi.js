import axios from 'axios';

// Create axios instance with base URL
const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('userType');
      window.location.href = '/student/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  studentLogin: (credentials) => api.post('/auth/login', { ...credentials, role: 'student' }),
  teacherLogin: (credentials) => api.post('/auth/login', { ...credentials, role: 'teacher' }),
  studentRegister: (userData) => api.post('/auth/register', { ...userData, role: 'student' }),
  teacherRegister: (userData) => api.post('/auth/register', { ...userData, role: 'teacher' }),
};

// Class API
export const classAPI = {
  getAll: () => api.get('/classes/teacher'),
  getStudentClasses: () => api.get('/classes/student'),
  getById: (id) => api.get(`/classes/${id}`),
  joinClass: (classCode) => api.post('/classes/join', { classCode }),
  cancelClass: (id, reason, cancellationDeadline) => api.post(`/classes/${id}/cancel`, { reason, cancellationDeadline }),
  reactivateClass: (id) => api.post(`/classes/${id}/reactivate`),
  create: (classData) => api.post('/classes', classData),
  update: (id, classData) => api.put(`/classes/${id}`, classData),
  delete: (id) => api.delete(`/classes/${id}`),
  extendClassTime: (id, extensionMinutes) => api.post(`/classes/${id}/extend`, { extensionMinutes }),
};

// Message API
export const messageAPI = {
  getMessages: (classId) => api.get(`/messages/class/${classId}`),
  sendMessage: (message) => api.post('/messages', message),
};

// File API
export const fileAPI = {
  uploadFile: (formData) => api.post('/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getFiles: (classId) => api.get(`/files/class/${classId}`),
  deleteFile: (fileId) => api.delete(`/files/${fileId}`),
};

// Assignment API
export const assignmentAPI = {
  getAssignments: (classId) => api.get(`/assignments/class/${classId}`),
  getAssignment: (assignmentId) => api.get(`/assignments/${assignmentId}`),
  createAssignment: (assignment) => api.post('/assignments', assignment),
  updateAssignment: (id, assignment) => api.put(`/assignments/${id}`, assignment),
  deleteAssignment: (id) => api.delete(`/assignments/${id}`),
  submitAssignment: (id, formData) => api.post(`/assignments/${id}/submit`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getSubmissions: (assignmentId) => api.get(`/assignments/${assignmentId}/submissions`),
  gradeSubmission: (assignmentId, submissionId, grade, feedback) => api.put(`/assignments/${assignmentId}/grade/${submissionId}`, { grade, feedback }),
};

// Attendance API
export const attendanceAPI = {
  markAttendance: (classId, studentId, status) => api.post('/attendance/mark', { classId, studentId, status }),
  getAttendance: (classId) => api.get(`/attendance/class/${classId}`),
  getMyAttendance: (studentId) => api.get(`/attendance/student/${studentId}`),
};

// Class Session API
export const classSessionAPI = {
  joinClass: (classId) => api.post('/class-sessions/join', { classId }),
  leaveClass: (classId) => api.post('/class-sessions/leave', { classId }),
  storeFaceDetection: (classId, faceDetected, confidence, faceDescriptor) => 
    api.post('/class-sessions/face-detection', { classId, faceDetected, confidence, faceDescriptor }),
  getClassSessions: (classId) => api.get(`/class-sessions/class/${classId}`),
  getStudentSessions: (classId) => api.get(`/class-sessions/student/${classId}`),
};

export default api;
