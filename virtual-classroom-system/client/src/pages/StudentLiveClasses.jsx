import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, ArrowLeft, Users, Calendar, Play, Clock } from 'lucide-react';
import { classAPI } from '../utils/api';

const StudentLiveClasses = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {
      const response = await classAPI.getStudentClasses();
      setClasses(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading classes:', error);
      setLoading(false);
    }
  };

  const joinLiveClass = (classId) => {
    navigate(`/join-live-class/${classId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/student/dashboard')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-5 w-5" />
              Back
            </button>
            <div className="flex items-center gap-2">
              <Video className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Live Classes</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {classes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Video className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Classes Enrolled</h3>
            <p className="text-gray-600 mb-6">Join a class first to attend live sessions</p>
            <button
              onClick={() => navigate('/student/join-class')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Join Class
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Classes</h2>
              <p className="text-gray-600">Select a class to join its live session</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {classes.map((classItem) => (
                <div
                  key={classItem._id}
                  className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow border-2 border-transparent hover:border-blue-300"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{classItem.title}</h3>
                      <p className="text-gray-600">{classItem.subject}</p>
                    </div>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                      {classItem.classCode}
                    </span>
                  </div>

                  {classItem.description && (
                    <p className="text-sm text-gray-500 mb-4 line-clamp-2">{classItem.description}</p>
                  )}

                  <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{classItem.students?.length || 0} students</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>Teacher: {classItem.teacher?.firstName} {classItem.teacher?.lastName}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => joinLiveClass(classItem._id)}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    <Play className="h-5 w-5" />
                    Join Live Class
                  </button>
                </div>
              ))}
            </div>

            {/* Instructions */}
            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h3 className="text-lg font-bold text-blue-900 mb-3">How to Join Live Classes:</h3>
              <ul className="space-y-2 text-blue-800">
                <li className="flex items-start gap-2">
                  <span className="font-bold">•</span>
                  <span>Click "Join Live Class" when your teacher starts a session</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">•</span>
                  <span>Watch the teacher's live video stream</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">•</span>
                  <span>Ask questions in real-time using the question panel</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">•</span>
                  <span>See when your questions are answered</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">•</span>
                  <span>Click "Leave" when you're done</span>
                </li>
              </ul>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default StudentLiveClasses;
