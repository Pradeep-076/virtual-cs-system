import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { GraduationCap, ArrowLeft, Users, MessageSquare, FileText, Award, Send, Upload, Trash2, XCircle, CheckCircle, Share2, Copy, QrCode } from 'lucide-react';
import { classAPI, messageAPI, fileAPI, assignmentAPI } from '../utils/api';
import { getClassJoinLink } from '../config';
import QRCode from 'qrcode';

const ClassDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [classData, setClassData] = useState(null);
  const [activeTab, setActiveTab] = useState('messages');
  const [messages, setMessages] = useState([]);
  const [files, setFiles] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const user = JSON.parse(localStorage.getItem('user'));

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const getShareLink = () => {
    return getClassJoinLink(classData.classCode);
  };

  const generateQRCode = async () => {
    try {
      const url = getShareLink();
      const qrCodeDataUrl = await QRCode.toDataURL(url, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      setQrCodeUrl(qrCodeDataUrl);
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  // Generate QR code when share dialog opens
  useEffect(() => {
    if (showShareDialog && classData?.classCode) {
      generateQRCode();
    }
  }, [showShareDialog, classData?.classCode]);

  useEffect(() => {
    loadClassData();
  }, [id]);

  useEffect(() => {
    if (activeTab === 'messages') loadMessages();
    if (activeTab === 'files') loadFiles();
    if (activeTab === 'assignments') loadAssignments();
  }, [activeTab]);

  const loadClassData = async () => {
    try {
      const response = await classAPI.getById(id);
      setClassData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading class:', error);
      setLoading(false);
    }
  };

  const loadMessages = async () => {
    try {
      const response = await messageAPI.getMessages(id);
      setMessages(response.data);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const loadFiles = async () => {
    try {
      const response = await fileAPI.getFiles(id);
      setFiles(response.data);
    } catch (error) {
      console.error('Error loading files:', error);
    }
  };

  const loadAssignments = async () => {
    try {
      const response = await assignmentAPI.getAssignments(id);
      setAssignments(response.data);
    } catch (error) {
      console.error('Error loading assignments:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await messageAPI.sendMessage({
        classId: id,
        content: newMessage,
        messageType: 'text'
      });
      setNewMessage('');
      loadMessages();
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('classId', id);

    try {
      await fileAPI.uploadFile(formData);
      loadFiles();
      alert('File uploaded successfully!');
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file');
    }
  };

  const handleCancelClass = async () => {
    if (!cancelReason.trim()) {
      alert('Please provide a reason for cancellation');
      return;
    }

    try {
      await classAPI.cancelClass(id, cancelReason);
      setShowCancelDialog(false);
      setCancelReason('');
      loadClassData();
      alert('Class cancelled successfully');
    } catch (error) {
      console.error('Error cancelling class:', error);
      alert(error.response?.data?.message || 'Failed to cancel class');
    }
  };

  const handleReactivateClass = async () => {
    if (window.confirm('Reactivate this class?')) {
      try {
        await classAPI.reactivateClass(id);
        loadClassData();
        alert('Class reactivated successfully');
      } catch (error) {
        console.error('Error reactivating class:', error);
        alert('Failed to reactivate class');
      }
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!classData) {
    return <div className="min-h-screen flex items-center justify-center">Class not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard')}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-5 w-5" />
                Back
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{classData.title}</h1>
                <p className="text-sm text-gray-600">{classData.subject}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">Class Code: {classData.classCode}</p>
                <p className="text-sm text-gray-600">
                  {classData.students?.length || 0}/100 students
                </p>
                <p className="text-sm text-gray-600">
                  {classData.schedule?.day} {classData.schedule?.startTime} - {classData.schedule?.endTime}
                </p>
                {classData.endDate && (
                  <p className="text-sm text-gray-600">
                    End Date: {new Date(classData.endDate).toLocaleDateString()}
                  </p>
                )}
              </div>
              {user.role === 'teacher' && (
                <button
                  onClick={() => setShowShareDialog(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Share2 className="h-5 w-5" />
                  Share Class
                </button>
              )}
              {user.role === 'student' && (
                <button
                  onClick={() => navigate(`/join-live-class/${id}`)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Award className="h-5 w-5" />
                  Join Live Class
                </button>
              )}
              {user.role === 'teacher' && (
                <>
                  {!classData.isCancelled ? (
                    <>
                      <button
                        onClick={() => navigate(`/live-class/${id}`)}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                      >
                        <Award className="h-5 w-5" />
                        Start Live Class
                      </button>
                      <button
                        onClick={() => setShowCancelDialog(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        <XCircle className="h-5 w-5" />
                        Cancel Class
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={handleReactivateClass}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <CheckCircle className="h-5 w-5" />
                      Reactivate Class
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('messages')}
              className={`flex items-center gap-2 py-4 border-b-2 transition-colors ${
                activeTab === 'messages'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <MessageSquare className="h-5 w-5" />
              Messages
            </button>
            <button
              onClick={() => setActiveTab('students')}
              className={`flex items-center gap-2 py-4 border-b-2 transition-colors ${
                activeTab === 'students'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Users className="h-5 w-5" />
              Students ({classData.students?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab('files')}
              className={`flex items-center gap-2 py-4 border-b-2 transition-colors ${
                activeTab === 'files'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText className="h-5 w-5" />
              Files
            </button>
            <button
              onClick={() => setActiveTab('assignments')}
              className={`flex items-center gap-2 py-4 border-b-2 transition-colors ${
                activeTab === 'assignments'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Award className="h-5 w-5" />
              Assignments
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Messages Tab */}
        {activeTab === 'messages' && (
          <div className="bg-white rounded-xl shadow-md">
            <div className="h-96 overflow-y-auto p-6 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg._id}
                  className={`flex ${msg.sender._id === user.id ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-md px-4 py-2 rounded-lg ${
                      msg.sender._id === user.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-200 text-gray-900'
                    }`}
                  >
                    <p className="text-xs font-semibold mb-1">
                      {msg.sender.firstName} {msg.sender.lastName} ({msg.sender.role})
                    </p>
                    <p>{msg.content}</p>
                    <p className="text-xs mt-1 opacity-75">
                      {new Date(msg.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage} className="p-4 border-t flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <button
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
              >
                <Send className="h-5 w-5" />
                Send
              </button>
            </form>
          </div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Enrolled Students</h3>
            <div className="space-y-3">
              {classData.students?.map((student) => (
                <div key={student._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold">{student.firstName} {student.lastName}</p>
                    <p className="text-sm text-gray-600">{student.email}</p>
                    {student.studentId && <p className="text-sm text-gray-500">ID: {student.studentId}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Files Tab */}
        {activeTab === 'files' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Class Files</h3>
              {user.role === 'teacher' && (
                <label className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Upload File
                  <input type="file" onChange={handleFileUpload} className="hidden" />
                </label>
              )}
            </div>
            <div className="space-y-3">
              {files.map((file) => (
                <div key={file._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold">{file.fileName}</p>
                    <p className="text-sm text-gray-600">
                      Uploaded by {file.uploadedBy.firstName} {file.uploadedBy.lastName}
                    </p>
                    <p className="text-xs text-gray-500">{new Date(file.createdAt).toLocaleDateString()}</p>
                  </div>
                  <a
                    href={`http://localhost:5000${file.fileUrl}`}
                    download
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Download
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Assignments Tab */}
        {activeTab === 'assignments' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Assignments</h3>
              {user.role === 'teacher' && (
                <button
                  onClick={() => navigate(`/class/${id}/create-assignment`)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                >
                  <Award className="h-5 w-5" />
                  Create Assignment
                </button>
              )}
            </div>
            
            {assignments.length === 0 ? (
              <div className="text-center py-12">
                <Award className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">No assignments yet</p>
                {user.role === 'teacher' && (
                  <p className="text-sm text-gray-400">Create your first assignment to get started</p>
                )}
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
                      className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all cursor-pointer hover:border-indigo-300"
                      onClick={() => {
                        if (user.role === 'student') {
                          navigate(`/assignment/${assignment._id}/submit`);
                        }
                      }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-lg text-gray-900">{assignment.title}</h4>
                        {userSubmission && (
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                            Submitted
                          </span>
                        )}
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{assignment.description}</p>
                      
                      <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-3">
                        <div className="flex items-center gap-1">
                          <FileText className="h-4 w-4" />
                          <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Award className="h-4 w-4" />
                          <span>{assignment.totalPoints} pts</span>
                        </div>
                        {user.role === 'teacher' && (
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            <span>{assignment.submissions?.length || 0} submissions</span>
                          </div>
                        )}
                      </div>

                      {user.role === 'teacher' && (
                        <div className="flex gap-2 pt-3 border-t">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              // Navigate to assignment view
                              navigate(`/assignment/${assignment._id}/view`);
                            }}
                            className="flex-1 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 text-sm font-medium"
                          >
                            View Submissions
                          </button>
                          <button
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (window.confirm('Delete this assignment? This cannot be undone.')) {
                                try {
                                  await assignmentAPI.deleteAssignment(assignment._id);
                                  loadAssignments();
                                  alert('Assignment deleted successfully!');
                                } catch (error) {
                                  alert('Failed to delete assignment');
                                }
                              }
                            }}
                            className="px-3 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 text-sm font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      )}

                      {user.role === 'student' && (
                        <div className="pt-3 border-t">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/assignment/${assignment._id}/submit`);
                            }}
                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                          >
                            {userSubmission ? 'View Submission' : 'Submit Assignment'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Cancel Class Dialog */}
      {showCancelDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Cancel Class</h3>
            <p className="text-gray-600 mb-4">
              Please provide a reason for cancelling this class. Students will be notified.
            </p>
            <p className="text-sm text-red-600 mb-4">
              Note: Classes cannot be cancelled less than 2 hours before the start time.
            </p>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Enter cancellation reason..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none resize-none"
              rows="4"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => {
                  setShowCancelDialog(false);
                  setCancelReason('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCancelClass}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancelled Class Banner */}
      {classData.isCancelled && (
        <div className="fixed bottom-4 right-4 bg-red-600 text-white px-6 py-4 rounded-lg shadow-lg">
          <div className="flex items-center gap-2">
            <XCircle className="h-5 w-5" />
            <div>
              <p className="font-semibold">This class has been cancelled</p>
              <p className="text-sm">Reason: {classData.cancellationReason}</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Share Class Dialog */}
      {showShareDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Share Class</h3>
              <button
                onClick={() => setShowShareDialog(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class Code
                </label>
                <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                  <span className="font-mono text-lg">{classData.classCode}</span>
                  <button
                    onClick={() => copyToClipboard(classData.classCode)}
                    className="ml-auto flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 text-sm"
                  >
                    <Copy className="h-4 w-4" />
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Join Link
                </label>
                <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600 truncate flex-1">{getShareLink()}</span>
                  <button
                    onClick={() => copyToClipboard(getShareLink())}
                    className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 text-sm"
                  >
                    <Copy className="h-4 w-4" />
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  QR Code
                </label>
                <div className="flex flex-col items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  {qrCodeUrl ? (
                    <>
                      <img src={qrCodeUrl} alt="Class QR Code" className="w-48 h-48 border-2 border-gray-300 rounded-lg" />
                      <p className="text-xs text-gray-600 text-center">Scan this QR code to join the class</p>
                      <button
                        onClick={() => {
                          const link = document.createElement('a');
                          link.download = `class-${classData?.classCode}-qr.png`;
                          link.href = qrCodeUrl;
                          link.click();
                        }}
                        className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 text-sm"
                      >
                        <QrCode className="h-4 w-4" />
                        Download QR
                      </button>
                    </>
                  ) : (
                    <div className="w-48 h-48 border-2 border-gray-300 rounded-lg flex items-center justify-center">
                      <QrCode className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                </div>
              </div>
              
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-blue-800">
                  Share this class code or link with students to allow them to join your class.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassDetails;
