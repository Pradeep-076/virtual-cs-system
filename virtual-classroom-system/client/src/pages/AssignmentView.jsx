import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Award, Users, FileText, Download, CheckCircle, X, Edit3, Save, Star, MessageSquare } from 'lucide-react';
import { assignmentAPI, classAPI } from '../utils/api';

const AssignmentView = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [classData, setClassData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [gradingMode, setGradingMode] = useState({});
  const [grades, setGrades] = useState({});
  const [feedback, setFeedback] = useState({});
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadAssignmentData();
  }, [assignmentId]);

  const loadAssignmentData = async () => {
    try {
      setLoading(true);
      console.log('Loading assignment data for ID:', assignmentId);
      
      // Load assignment details
      const assignmentResponse = await assignmentAPI.getAssignment(assignmentId);
      const currentAssignment = assignmentResponse.data;
      
      console.log('Assignment response:', currentAssignment);
      
      if (!currentAssignment) {
        console.error('Assignment not found');
        navigate('/teacher/assignments');
        return;
      }
      
      setAssignment(currentAssignment);
      
      // Load class data
      const classResponse = await classAPI.getById(currentAssignment.class);
      setClassData(classResponse.data);
      
      // Initialize grades and feedback from existing data
      const initialGrades = {};
      const initialFeedback = {};
      currentAssignment.submissions?.forEach(submission => {
        initialGrades[submission._id] = submission.grade || '';
        initialFeedback[submission._id] = submission.feedback || '';
      });
      
      setGrades(initialGrades);
      setFeedback(initialFeedback);
      
    } catch (error) {
      console.error('Error loading assignment data:', error);
      alert('Failed to load assignment: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleGradeSubmission = async (submissionId) => {
    try {
      await assignmentAPI.gradeSubmission(assignmentId, submissionId, parseFloat(grades[submissionId]), feedback[submissionId]);
      
      // Reload assignment data to get updated grades
      await loadAssignmentData();
      
      // Exit grading mode for this submission
      setGradingMode(prev => ({ ...prev, [submissionId]: false }));
      
      alert('Assignment graded successfully!');
    } catch (error) {
      console.error('Error grading submission:', error);
      alert('Failed to grade assignment');
    }
  };

  const toggleGradingMode = (submissionId) => {
    setGradingMode(prev => ({ ...prev, [submissionId]: !prev[submissionId] }));
  };

  const handleGradeChange = (submissionId, value) => {
    setGrades(prev => ({ ...prev, [submissionId]: value }));
  };

  const handleFeedbackChange = (submissionId, value) => {
    setFeedback(prev => ({ ...prev, [submissionId]: value }));
  };

  const downloadFile = (fileUrl, studentName) => {
    if (fileUrl) {
      const fullUrl = `http://localhost:8000${fileUrl}`;
      const link = document.createElement('a');
      link.href = fullUrl;
      link.download = `${studentName}_submission`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading assignment details...</p>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Assignment not found</p>
      </div>
    );
  }

  const dueDate = new Date(assignment.dueDate);
  const now = new Date();
  // Fix timezone issue by comparing in the same timezone
  const isOverdue = dueDate.getTime() < now.getTime();
  const submissionCount = assignment.submissions?.length || 0;
  const totalStudents = classData?.students?.length || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/teacher/assignments')}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-5 w-5" />
                Back to Assignments
              </button>
              <div className="flex items-center gap-2">
                <FileText className="h-8 w-8 text-indigo-600" />
                <h1 className="text-2xl font-bold text-gray-900">Assignment Details</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Assignment Overview */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{assignment.title}</h2>
              <p className="text-gray-600 mb-4">{assignment.description}</p>
              
              <div className="flex flex-wrap gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">Due Date</p>
                    <p className={`font-medium ${isOverdue ? 'text-red-600' : 'text-gray-900'}`}>
                      {dueDate.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">Total Points</p>
                    <p className="font-medium text-gray-900">{assignment.totalPoints}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">Submissions</p>
                    <p className="font-medium text-gray-900">{submissionCount} / {totalStudents}</p>
                  </div>
                </div>
              </div>
            </div>
            
            {isOverdue && (
              <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                Overdue
              </span>
            )}
          </div>
        </div>

        {/* Student Submissions */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Student Submissions ({submissionCount})
          </h3>

          {submissionCount === 0 ? (
            <div className="text-center py-12">
              <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">No submissions yet</p>
              <p className="text-sm text-gray-400">
                Students haven't submitted this assignment yet
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {assignment.submissions.map((submission) => {
                const isGraded = submission.grade !== undefined && submission.grade !== null;
                const isEditing = gradingMode[submission._id];
                
                return (
                  <div
                    key={submission._id}
                    className="border-2 border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-lg font-semibold text-gray-900">
                            {submission.student?.firstName} {submission.student?.lastName}
                          </h4>
                          {submission.student?.studentId && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded">
                              ID: {submission.student.studentId}
                            </span>
                          )}
                          {isGraded && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full flex items-center gap-1">
                              <CheckCircle className="h-3 w-3" />
                              Graded
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>Submitted: {new Date(submission.submittedAt).toLocaleString()}</span>
                          </div>
                          {submission.fileUrl && (
                            <div className="flex items-center gap-1">
                              <FileText className="h-4 w-4" />
                              <span>File submitted</span>
                            </div>
                          )}
                        </div>

                        {/* Submission Content */}
                        {submission.content && (
                          <div className="bg-gray-50 rounded-lg p-3 mb-3">
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">
                              {submission.content}
                            </p>
                          </div>
                        )}

                        {/* File Download */}
                        {submission.fileUrl && (
                          <button
                            onClick={() => downloadFile(submission.fileUrl, `${submission.student?.firstName}_${submission.student?.lastName}`)}
                            className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 text-sm font-medium"
                          >
                            <Download className="h-4 w-4" />
                            Download File
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Grading Section */}
                    <div className="border-t border-gray-200 pt-4 mt-4">
                      {isEditing ? (
                        <div className="space-y-3">
                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Grade (out of {assignment.totalPoints})
                              </label>
                              <input
                                type="number"
                                min="0"
                                max={assignment.totalPoints}
                                value={grades[submission._id] || ''}
                                onChange={(e) => handleGradeChange(submission._id, e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                placeholder="Enter grade"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Feedback
                              </label>
                              <textarea
                                value={feedback[submission._id] || ''}
                                onChange={(e) => handleFeedbackChange(submission._id, e.target.value)}
                                rows="3"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                placeholder="Provide feedback..."
                              />
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleGradeSubmission(submission._id)}
                              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm"
                            >
                              <Save className="h-4 w-4" />
                              Save Grade
                            </button>
                            <button
                              onClick={() => toggleGradingMode(submission._id)}
                              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium text-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {isGraded ? (
                            <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg">
                              <div className="flex items-center gap-2">
                                <Star className="h-5 w-5 text-green-600" />
                                <span className="font-bold text-green-900">
                                  Grade: {submission.grade}/{assignment.totalPoints}
                                </span>
                              </div>
                              {submission.feedback && (
                                <div className="flex items-center gap-2 text-sm text-green-700">
                                  <MessageSquare className="h-4 w-4" />
                                  <span>{submission.feedback}</span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="p-3 bg-yellow-50 rounded-lg">
                              <p className="text-yellow-800 text-sm">Not graded yet</p>
                            </div>
                          )}
                          <button
                            onClick={() => toggleGradingMode(submission._id)}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium text-sm"
                          >
                            <Edit3 className="h-4 w-4" />
                            {isGraded ? 'Edit Grade' : 'Grade Submission'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AssignmentView;
