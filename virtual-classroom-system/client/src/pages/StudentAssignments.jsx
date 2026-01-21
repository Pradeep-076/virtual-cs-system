import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, ArrowLeft, Calendar, FileText, CheckCircle, Clock } from 'lucide-react';
import { classAPI, assignmentAPI } from '../utils/api';

const StudentAssignments = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadClasses();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      loadAssignments(selectedClass._id);
    }
  }, [selectedClass]);

  const loadClasses = async () => {
    try {
      const response = await classAPI.getStudentClasses();
      setClasses(response.data);
      if (response.data.length > 0) {
        setSelectedClass(response.data[0]);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error loading classes:', error);
      setLoading(false);
    }
  };

  const loadAssignments = async (classId) => {
    try {
      const response = await assignmentAPI.getAssignments(classId);
      setAssignments(response.data);
    } catch (error) {
      console.error('Error loading assignments:', error);
      setAssignments([]);
    }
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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/student/dashboard')}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-5 w-5" />
                Back
              </button>
              <div className="flex items-center gap-2">
                <Award className="h-8 w-8 text-orange-600" />
                <h1 className="text-2xl font-bold text-gray-900">My Assignments</h1>
              </div>
            </div>
            <div className="text-sm text-gray-600">
              {user.firstName} {user.lastName}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {classes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Award className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Classes Enrolled</h3>
            <p className="text-gray-600 mb-6">Join a class first to view assignments</p>
            <button
              onClick={() => navigate('/student/join-class')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Join Class
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-4 gap-6">
            {/* Class List Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-md p-4 mb-4">
                <h3 className="font-semibold text-gray-900 mb-4">Your Classes</h3>
                <div className="space-y-2">
                  {classes.map((classItem) => (
                    <button
                      key={classItem._id}
                      onClick={() => setSelectedClass(classItem)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        selectedClass?._id === classItem._id
                          ? 'bg-orange-50 border-2 border-orange-500'
                          : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                      }`}
                    >
                      <p className="font-semibold text-sm">{classItem.title}</p>
                      <p className="text-xs text-gray-600">{classItem.subject}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Statistics */}
              <div className="bg-white rounded-xl shadow-md p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Overview</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total</span>
                    <span className="font-bold text-gray-900">{assignments.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Submitted</span>
                    <span className="font-bold text-green-600">
                      {assignments.filter(a => a.submissions?.some(s => s.student._id === user.id)).length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Pending</span>
                    <span className="font-bold text-orange-600">
                      {assignments.filter(a => !a.submissions?.some(s => s.student._id === user.id)).length}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Assignments Content */}
            <div className="lg:col-span-3">
              {selectedClass && (
                <>
                  {/* Class Header */}
                  <div className="bg-white rounded-xl shadow-md p-6 mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">{selectedClass.title}</h2>
                      <p className="text-gray-600">{selectedClass.subject}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        Teacher: {selectedClass.teacher?.firstName} {selectedClass.teacher?.lastName}
                      </p>
                    </div>
                  </div>

                  {/* Assignments List */}
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">
                      Assignments ({assignments.length})
                    </h3>

                    {assignments.length === 0 ? (
                      <div className="text-center py-12">
                        <Award className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 mb-2">No assignments yet</p>
                        <p className="text-sm text-gray-400">
                          Your teacher will create assignments here
                        </p>
                      </div>
                    ) : (
                      <div className="grid md:grid-cols-2 gap-4">
                        {assignments.map((assignment) => {
                          const userSubmission = assignment.submissions?.find(
                            s => s.student?._id === user.id
                          );

                          return (
                            <div
                              key={assignment._id}
                              className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all cursor-pointer hover:border-orange-300"
                              onClick={() => navigate(`/assignment/${assignment._id}/submit`)}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <h4 className="font-semibold text-lg text-gray-900">{assignment.title}</h4>
                                {userSubmission ? (
                                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full flex items-center gap-1">
                                    <CheckCircle className="h-3 w-3" />
                                    Submitted
                                  </span>
                                ) : (
                                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    Pending
                                  </span>
                                )}
                              </div>

                              <p className="text-gray-600 text-sm mb-3 line-clamp-2">{assignment.description}</p>

                              <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-3">
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-4 w-4" />
                                  <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Award className="h-4 w-4" />
                                  <span>{assignment.totalPoints} pts</span>
                                </div>
                              </div>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/assignment/${assignment._id}/submit`);
                                }}
                                className={`w-full px-4 py-2 rounded-lg font-medium text-sm ${
                                  userSubmission
                                    ? 'bg-green-50 text-green-700 hover:bg-green-100'
                                    : 'bg-orange-600 text-white hover:bg-orange-700'
                                }`}
                              >
                                {userSubmission ? 'View Submission' : 'Submit Assignment'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentAssignments;
