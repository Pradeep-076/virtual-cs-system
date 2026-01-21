import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Video, MessageSquare, FileText, Award, LogOut, User, Plus } from 'lucide-react';
import { classAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/student/login');
      return;
    }
    fetchClasses();
  }, [user, navigate]);

  const fetchClasses = async () => {
    try {
      const response = await classAPI.getStudentClasses();
      console.log('Student classes data:', response.data);
      response.data.forEach((classItem, index) => {
        console.log(`Class ${index}:`, {
          title: classItem.title,
          endDate: classItem.endDate,
          endTime: classItem.endTime
        });
      });
      setClasses(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/student/login');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <GraduationCap className="h-8 w-8 text-blue-600" />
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
            <p className="text-gray-600">Here's what's happening in your classroom today</p>
          </div>
          <button
            onClick={() => navigate('/student/join-class')}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
          >
            <Plus className="h-5 w-5" />
            Join Class
          </button>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <DashboardCard
            icon={<Video className="h-8 w-8 text-blue-600" />}
            title="Live Lectures"
            description="Join ongoing classes"
            bgColor="bg-blue-50"
            onClick={() => navigate('/student/live-classes')}
          />
          <DashboardCard
            icon={<MessageSquare className="h-8 w-8 text-green-600" />}
            title="Messages"
            description="Chat with teachers"
            bgColor="bg-green-50"
            onClick={() => navigate('/student/messages')}
          />
          <DashboardCard
            icon={<FileText className="h-8 w-8 text-purple-600" />}
            title="Materials"
            description="Access study resources"
            bgColor="bg-purple-50"
            onClick={() => navigate('/student/materials')}
          />
          <DashboardCard
            icon={<Award className="h-8 w-8 text-orange-600" />}
            title="Assignments"
            description="View and submit work"
            bgColor="bg-orange-50"
            onClick={() => navigate('/student/assignments')}
          />
        </div>

        {/* My Classes */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">My Classes</h3>
          {loading ? (
            <p className="text-gray-500 text-center py-8">Loading classes...</p>
          ) : classes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">You haven't joined any classes yet.</p>
              <button
                onClick={() => navigate('/student/join-class')}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Join Your First Class
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {classes.map((classItem) => (
                <ClassItem
                  key={classItem._id}
                  classId={classItem._id}
                  subject={classItem.title}
                  time={classItem.endTime ? `Ends at ${classItem.endTime}` : 'No time set'}
                  endDate={classItem.endDate ? 
                    (new Date(classItem.endDate).toLocaleDateString() !== 'Invalid Date' 
                      ? new Date(classItem.endDate).toLocaleDateString() 
                      : 'No valid end date') 
                    : 'No end date set'}
                  teacher={`${classItem.teacher.firstName} ${classItem.teacher.lastName}`}
                  onClick={() => navigate(`/class/${classItem._id}`)}
                />
              ))}
            </div>
          )}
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

const ClassItem = ({ subject, time, endDate, teacher, onClick }) => {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
      <div>
        <h4 className="font-semibold text-gray-900">{subject}</h4>
        <p className="text-sm text-gray-600">{time}</p>
        <p className="text-sm text-gray-600">End Date: {endDate}</p>
        <p className="text-sm text-gray-500">Teacher: {teacher}</p>
      </div>
      <button 
        onClick={onClick}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        View Class
      </button>
    </div>
  );
};

export default StudentDashboard;
