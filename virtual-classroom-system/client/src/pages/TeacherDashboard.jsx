import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Video, Users, FileText, Award, LogOut, User, Plus, BookOpen, Calendar, Trash2, Clock } from 'lucide-react';
import { classAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/teacher/login');
      return;
    }
    loadClasses();
  }, [user, navigate]);

  const loadClasses = async () => {
    try {
      const response = await classAPI.getAll();
      setClasses(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
      setClasses([]);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/teacher/login');
  };

  const handleDeleteClass = async (classId, e) => {
    e.stopPropagation(); // Prevent navigation to class details
    
    if (window.confirm('Are you sure you want to delete this class? This action cannot be undone.')) {
      try {
        await classAPI.delete(classId);
        // Remove the deleted class from the state
        setClasses(classes.filter(c => c._id !== classId));
        alert('Class deleted successfully');
      } catch (error) {
        console.error('Delete class error:', error);
        const errorMessage = error.response?.data?.message || 'Failed to delete class';
        alert(errorMessage);
      }
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <GraduationCap className="h-8 w-8 text-indigo-600" />
              <h1 className="text-2xl font-bold text-gray-900">Virtual Classroom</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-gray-600" />
                <span className="text-gray-700 font-medium">
                  {user.firstName} {user.lastName}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="h-5 w-5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {user.firstName}!</h2>
            <p className="text-gray-600">Manage your classes and students</p>
          </div>
          <button 
            onClick={() => navigate('/teacher/create-class')}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-lg"
          >
            <Plus className="h-5 w-5" />
            Create New Class
          </button>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <DashboardCard
            icon={<Video className="h-8 w-8 text-indigo-600" />}
            title="Start Lecture"
            description="Begin live session"
            bgColor="bg-indigo-50"
            onClick={() => navigate('/teacher/start-live-class')}
          />
          <DashboardCard
            icon={<Users className="h-8 w-8 text-green-600" />}
            title="Students"
            description="Manage student list"
            bgColor="bg-green-50"
            onClick={() => navigate('/teacher/students')}
          />
          <DashboardCard
            icon={<FileText className="h-8 w-8 text-purple-600" />}
            title="Materials"
            description="Upload resources"
            bgColor="bg-purple-50"
            onClick={() => navigate('/teacher/materials')}
          />
          <DashboardCard
            icon={<Award className="h-8 w-8 text-orange-600" />}
            title="Assignments"
            description="Create & grade work"
            bgColor="bg-orange-50"
            onClick={() => navigate('/teacher/assignments')}
          />
        </div>

        {/* My Classes */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">My Classes</h3>
          {loading ? (
            <p className="text-gray-500 text-center py-8">Loading classes...</p>
          ) : classes.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No classes yet</p>
              <p className="text-sm text-gray-400 mb-6">Create your first class to get started!</p>
              <button
                onClick={() => navigate('/teacher/create-class')}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Create Class
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {classes.map((classItem) => (
                <div
                  key={classItem._id}
                  onClick={() => navigate(`/class/${classItem._id}`)}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg text-gray-900">{classItem.title}</h4>
                      <p className="text-sm text-gray-600">{classItem.subject}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-medium rounded-full">
                        {classItem.classCode}
                      </span>
                      {!classItem.isActive && (
                        <button
                          onClick={(e) => handleDeleteClass(classItem._id, e)}
                          className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                          title="Delete class"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  {classItem.description && (
                    <p className="text-sm text-gray-500 mb-3 line-clamp-2">{classItem.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{classItem.students?.length || 0} students</span>
                    </div>
                    {classItem.schedule?.day && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>{classItem.schedule.day}</span>
                      </div>
                    )}
                    {classItem.endTime && (
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{classItem.endTime}</span>
                      </div>
                    )}
                    {classItem.endDate && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(classItem.endDate).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Statistics */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-sm font-medium text-gray-600 mb-2">Total Classes</h4>
            <p className="text-3xl font-bold text-gray-900">{classes.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-sm font-medium text-gray-600 mb-2">Total Students</h4>
            <p className="text-3xl font-bold text-gray-900">
              {classes.reduce((sum, c) => sum + (c.students?.length || 0), 0)}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-sm font-medium text-gray-600 mb-2">Active Classes</h4>
            <p className="text-3xl font-bold text-gray-900">{classes.filter(c => c.isActive).length}</p>
          </div>
        </div>
      </main>
    </div>
  );
};

const DashboardCard = ({ icon, title, description, bgColor, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`${bgColor} p-6 rounded-xl hover:shadow-lg transition-shadow cursor-pointer`}
    >
      <div className="mb-3">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
};

export default TeacherDashboard;
