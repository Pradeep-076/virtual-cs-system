import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GraduationCap, ArrowLeft, Plus, X, Calendar, Award, FileText, Users } from 'lucide-react';
import { assignmentAPI, classAPI } from '../utils/api';

const AssignmentManager = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const [classData, setClassData] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    totalPoints: 100
  });
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadClassData();
    loadAssignments();
  }, [classId]);

  const loadClassData = async () => {
    try {
      const response = await classAPI.getById(classId);
      setClassData(response.data);
    } catch (error) {
      console.error('Error loading class:', error);
    }
  };

  const loadAssignments = async () => {
    try {
      const response = await assignmentAPI.getAssignments(classId);
      setAssignments(response.data);
    } catch (error) {
      console.error('Error loading assignments:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await assignmentAPI.createAssignment({
        classId,
        ...formData
      });
      setShowCreateModal(false);
      setFormData({ title: '', description: '', dueDate: '', totalPoints: 100 });
      loadAssignments();
      alert('Assignment created successfully!');
    } catch (error) {
      console.error('Failed to create assignment:', error);
      alert(error.response?.data?.message || 'Failed to create assignment');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAssignment = async (assignmentId, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    try {
      await assignmentAPI.deleteAssignment(assignmentId);
      loadAssignments();
      alert('Assignment deleted successfully!');
    } catch (error) {
      console.error('Failed to delete assignment:', error);
      alert(error.response?.data?.message || 'Failed to delete assignment');
    }
  };

  if (!classData) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const isTeacher = user.role === 'teacher';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(`/class/${classId}`)}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-5 w-5" />
                Back to Class
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{classData.title}</h1>
                <p className="text-sm text-gray-600">Assignments</p>
              </div>
            </div>
            {isTeacher && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-lg"
              >
                <Plus className="h-5 w-5" />
                Create Assignment
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <StatCard
            icon={<FileText className="h-8 w-8 text-indigo-600" />}
            label="Total Assignments"
            value={assignments.length}
            bgColor="bg-indigo-50"
          />
          <StatCard
            icon={<Users className="h-8 w-8 text-green-600" />}
            label="Students"
            value={classData.students?.length || 0}
            bgColor="bg-green-50"
          />
          <StatCard
            icon={<Award className="h-8 w-8 text-orange-600" />}
            label="Avg. Submissions"
            value={assignments.length > 0 
              ? Math.round(assignments.reduce((sum, a) => sum + (a.submissions?.length || 0), 0) / assignments.length)
              : 0}
            bgColor="bg-orange-50"
          />
        </div>

        {/* Assignments List */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">All Assignments</h3>
          {assignments.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No assignments yet</p>
              {isTeacher && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Create First Assignment
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {assignments.map((assignment) => (
                <AssignmentCard
                  key={assignment._id}
                  assignment={assignment}
                  isTeacher={isTeacher}
                  onDelete={() => handleDeleteAssignment(assignment._id, assignment.title)}
                  onView={() => navigate(`/assignment/${assignment._id}/view`)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Create Assignment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-900">Create New Assignment</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assignment Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g., UML Diagrams Assignment"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows="5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Describe the assignment requirements, instructions, and expectations..."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date *
                  </label>
                  <input
                    type="datetime-local"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleInputChange}
                    required
                    min={new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16)} // Minimum 1 hour from now
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Points *
                  </label>
                  <input
                    type="number"
                    name="totalPoints"
                    value={formData.totalPoints}
                    onChange={handleInputChange}
                    required
                    min="1"
                    max="1000"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating...' : 'Create Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, label, value, bgColor }) => {
  return (
    <div className={`${bgColor} p-6 rounded-xl`}>
      <div className="flex items-center gap-4">
        <div>{icon}</div>
        <div>
          <p className="text-sm text-gray-600">{label}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
};

const AssignmentCard = ({ assignment, isTeacher, onDelete, onView }) => {
  const dueDate = new Date(assignment.dueDate);
  const now = new Date();
  // Fix timezone issue by comparing in the same timezone
  const isOverdue = dueDate.getTime() < now.getTime();
  const submissionCount = assignment.submissions?.length || 0;

  return (
    <div className="p-6 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h4 className="text-lg font-semibold text-gray-900 mb-2">{assignment.title}</h4>
          <p className="text-gray-600 mb-3 line-clamp-2">{assignment.description}</p>
          
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className={isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}>
                Due: {dueDate.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-gray-500" />
              <span className="text-gray-600">{assignment.totalPoints} points</span>
            </div>
            {isTeacher && (
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-500" />
                <span className="text-gray-600">{submissionCount} submissions</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 ml-4">
          <button
            onClick={onView}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            View
          </button>
          {isTeacher && (
            <button
              onClick={onDelete}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssignmentManager;
