import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import StudentLogin from './pages/StudentLogin';
import TeacherLogin from './pages/TeacherLogin';
import StudentRegister from './pages/StudentRegister';
import TeacherRegister from './pages/TeacherRegister';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import CreateClass from './pages/CreateClass';
import JoinClass from './pages/JoinClass';
import ClassDetails from './pages/ClassDetails';
import CreateAssignment from './pages/CreateAssignment';
import SubmitAssignment from './pages/SubmitAssignment';
import AssignmentManagement from './pages/AssignmentManagement';
import MaterialsManagement from './pages/MaterialsManagement';
import StudentManagement from './pages/StudentManagement';
import StartLiveClass from './pages/StartLiveClass';
import LiveClass from './pages/LiveClass';
import JoinLiveClass from './pages/JoinLiveClass';
import StudentLiveClasses from './pages/StudentLiveClasses';
import StudentMessages from './pages/StudentMessages';
import StudentMaterials from './pages/StudentMaterials';
import StudentAssignments from './pages/StudentAssignments';
import AssignmentView from './pages/AssignmentView';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/student/login" element={<StudentLogin />} />
          <Route path="/teacher/login" element={<TeacherLogin />} />
          <Route path="/student/register" element={<StudentRegister />} />
          <Route path="/teacher/register" element={<TeacherRegister />} />
          
          {/* Protected Student Routes */}
          <Route 
            path="/student/dashboard" 
            element={
              <ProtectedRoute requiredRole="student">
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/live-classes" 
            element={
              <ProtectedRoute requiredRole="student">
                <StudentLiveClasses />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/messages" 
            element={
              <ProtectedRoute requiredRole="student">
                <StudentMessages />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/materials" 
            element={
              <ProtectedRoute requiredRole="student">
                <StudentMaterials />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/assignments" 
            element={
              <ProtectedRoute requiredRole="student">
                <StudentAssignments />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/join-class" 
            element={
              <ProtectedRoute requiredRole="student">
                <JoinClass />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/join-live-class/:classId" 
            element={
              <ProtectedRoute requiredRole="student">
                <JoinLiveClass />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/assignment/:assignmentId/submit" 
            element={
              <ProtectedRoute requiredRole="student">
                <SubmitAssignment />
              </ProtectedRoute>
            } 
          />
          
          {/* Protected Teacher Routes */}
          <Route 
            path="/teacher/dashboard" 
            element={
              <ProtectedRoute requiredRole="teacher">
                <TeacherDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/teacher/create-class" 
            element={
              <ProtectedRoute requiredRole="teacher">
                <CreateClass />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/teacher/assignments" 
            element={
              <ProtectedRoute requiredRole="teacher">
                <AssignmentManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/teacher/materials" 
            element={
              <ProtectedRoute requiredRole="teacher">
                <MaterialsManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/teacher/students" 
            element={
              <ProtectedRoute requiredRole="teacher">
                <StudentManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/teacher/start-live-class" 
            element={
              <ProtectedRoute requiredRole="teacher">
                <StartLiveClass />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/live-class/:classId" 
            element={
              <ProtectedRoute requiredRole="teacher">
                <LiveClass />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/class/:id" 
            element={
              <ProtectedRoute>
                <ClassDetails />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/class/:classId/create-assignment" 
            element={
              <ProtectedRoute requiredRole="teacher">
                <CreateAssignment />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/assignment/:assignmentId/view" 
            element={
              <ProtectedRoute requiredRole="teacher">
                <AssignmentView />
              </ProtectedRoute>
            } 
          />
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
