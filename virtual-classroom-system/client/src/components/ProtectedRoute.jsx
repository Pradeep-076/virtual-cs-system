import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, loading, isTeacher, isStudent } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login based on required role or default to student login
    const loginPath = requiredRole === 'teacher' ? '/teacher/login' : '/student/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  // Check role-specific access
  if (requiredRole === 'teacher' && !isTeacher()) {
    return <Navigate to="/student/login" state={{ from: location }} replace />;
  }

  if (requiredRole === 'student' && !isStudent()) {
    return <Navigate to="/teacher/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
