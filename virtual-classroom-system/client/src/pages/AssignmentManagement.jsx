import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, ArrowLeft, Award, Plus, Calendar, FileText, Users, Trash2 } from 'lucide-react';
import { classAPI, assignmentAPI } from '../utils/api';

const AssignmentManagement = () => {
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
      const response = await classAPI.getAll();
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

  const handleDeleteAssignment = async (assignmentId, assignmentTitle) => {
    if (!window.confirm(`Delete "${assignmentTitle}"? This will remove it for all students.`)) {
      return;
    }

    try {
      await assignmentAPI.deleteAssignment(assignmentId);
      loadAssignments(selectedClass._id);
      alert('Assignment deleted successfully!');
    } catch (error) {
      console.error('Error deleting assignment:', error);
      alert('Failed to delete assignment');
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
                onClick={() => navigate('/teacher/dashboard')}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-5 w-5" />
                Back
              </button>
              <div className="flex items-center gap-2">
                <Award className="h-8 w-8 text-orange-600" />
                <h1 className="text-2xl font-bold text-gray-900">Assignment Management</h1>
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
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Classes Yet</h3>
            <p className="text-gray-600 mb-6">Create a class first to manage assignments</p>
            <button
              onClick={() => navigate('/teacher/create-class')}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Create Class
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-4 gap-6">
            {/* Class List Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-md p-4">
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
            </div>

            {/* Assignments Content */}
            <div className="lg:col-span-3">
              {selectedClass && (
                <>
                  {/* Class Header */}
                  <div className="bg-white rounded-xl shadow-md p-6 mb-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">{selectedClass.title}</h2>
                        <p className="text-gray-600">{selectedClass.subject}</p>
                      </div>
                      <button
                        onClick={() => navigate(`/class/${selectedClass._id}/create-assignment`)}
                        className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 shadow-lg"
                      >
                        <Plus className="h-5 w-5" />
                        Create Assignment
                      </button>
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
                        <p className="text-sm text-gray-400 mb-6">
                          Create your first assignment for this class
                        </p>
                        <button
                          onClick={() => navigate(`/class/${selectedClass._id}/create-assignment`)}
                          className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                        >
                          Create Assignment
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {assignments.map((assignment) => {
                          const dueDate = new Date(assignment.dueDate);
                          const now = new Date();
                          // Fix timezone issue by comparing in the same timezone
                          const isOverdue = dueDate.getTime() < now.getTime();
                          const submissionCount = assignment.submissions?.length || 0;
                          const totalStudents = selectedClass.students?.length || 0;

                          return (
                            <div
                              key={assignment._id}
                              className="border-2 border-gray-200 rounded-lg p-5 hover:shadow-lg transition-all"
                            >
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <h4 className="text-lg font-bold text-gray-900 mb-1">
                                    {assignment.title}
                                  </h4>
                                  <p className="text-gray-600 text-sm mb-3">
                                    {assignment.description}
                                  </p>
                                </div>
                                {isOverdue && (
                                  <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                                    Overdue
                                  </span>
                                )}
                              </div>

                              {/* Assignment Details */}
                              <div className="grid md:grid-cols-3 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-2 text-sm">
                                  <Calendar className="h-4 w-4 text-gray-500" />
                                  <div>
                                    <p className="text-xs text-gray-500">Due Date</p>
                                    <p className="font-medium text-gray-900">
                                      {dueDate.toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <Award className="h-4 w-4 text-gray-500" />
                                  <div>
                                    <p className="text-xs text-gray-500">Total Points</p>
                                    <p className="font-medium text-gray-900">
                                      {assignment.totalPoints}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <Users className="h-4 w-4 text-gray-500" />
                                  <div>
                                    <p className="text-xs text-gray-500">Submissions</p>
                                    <p className="font-medium text-gray-900">
                                      {submissionCount} / {totalStudents}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex gap-3">
                                <button
                                  onClick={() => navigate(`/class/${selectedClass._id}`)}
                                  className="flex-1 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 font-medium text-sm"
                                >
                                  View in Class
                                </button>
                                <button
                                  onClick={() => navigate(`/assignment/${assignment._id}/view`)}
                                  className="flex-1 px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 font-medium text-sm"
                                >
                                  View Submissions ({submissionCount})
                                </button>
                                <button
                                  onClick={() => handleDeleteAssignment(assignment._id, assignment.title)}
                                  className="px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 font-medium text-sm flex items-center gap-2"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Delete
                                </button>
                              </div>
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

export default AssignmentManagement;
