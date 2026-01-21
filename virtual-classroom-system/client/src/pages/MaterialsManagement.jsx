import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, ArrowLeft, FileText, Plus, Upload, Trash2, Download, File } from 'lucide-react';
import { classAPI, fileAPI } from '../utils/api';

const MaterialsManagement = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadClasses();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      loadFiles(selectedClass._id);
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

  const loadFiles = async (classId) => {
    try {
      const response = await fileAPI.getFiles(classId);
      setFiles(response.data);
    } catch (error) {
      console.error('Error loading files:', error);
      setFiles([]);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('classId', selectedClass._id);

    try {
      await fileAPI.uploadFile(formData);
      loadFiles(selectedClass._id);
      alert('File uploaded successfully!');
      e.target.value = ''; // Reset file input
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (fileId, fileName) => {
    if (!window.confirm(`Delete "${fileName}"? This will remove it for all students.`)) {
      return;
    }

    try {
      await fileAPI.deleteFile(fileId);
      loadFiles(selectedClass._id);
      alert('File deleted successfully!');
    } catch (error) {
      console.error('Error deleting file:', error);
      alert('Failed to delete file');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    const iconClass = "h-8 w-8";
    
    if (['pdf'].includes(ext)) return <File className={`${iconClass} text-red-500`} />;
    if (['doc', 'docx'].includes(ext)) return <File className={`${iconClass} text-blue-500`} />;
    if (['xls', 'xlsx'].includes(ext)) return <File className={`${iconClass} text-green-500`} />;
    if (['ppt', 'pptx'].includes(ext)) return <File className={`${iconClass} text-orange-500`} />;
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return <File className={`${iconClass} text-purple-500`} />;
    return <FileText className={`${iconClass} text-gray-500`} />;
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
                <FileText className="h-8 w-8 text-purple-600" />
                <h1 className="text-2xl font-bold text-gray-900">Materials Management</h1>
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
            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Classes Yet</h3>
            <p className="text-gray-600 mb-6">Create a class first to upload materials</p>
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
                          ? 'bg-purple-50 border-2 border-purple-500'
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

            {/* Files Content */}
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
                      <label className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 shadow-lg cursor-pointer">
                        <Upload className="h-5 w-5" />
                        {uploading ? 'Uploading...' : 'Upload File'}
                        <input
                          type="file"
                          onChange={handleFileUpload}
                          className="hidden"
                          disabled={uploading}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Files List */}
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">
                      Materials ({files.length})
                    </h3>

                    {files.length === 0 ? (
                      <div className="text-center py-12">
                        <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 mb-2">No materials yet</p>
                        <p className="text-sm text-gray-400 mb-6">
                          Upload your first file for this class
                        </p>
                        <label className="inline-flex items-center gap-2 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 cursor-pointer">
                          <Upload className="h-5 w-5" />
                          Upload File
                          <input
                            type="file"
                            onChange={handleFileUpload}
                            className="hidden"
                            disabled={uploading}
                          />
                        </label>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {files.map((file) => (
                          <div
                            key={file._id}
                            className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all"
                          >
                            <div className="flex items-center gap-4">
                              {/* File Icon */}
                              <div className="flex-shrink-0">
                                {getFileIcon(file.fileName)}
                              </div>

                              {/* File Info */}
                              <div className="flex-1 min-w-0">
                                <h4 className="font-semibold text-gray-900 truncate">
                                  {file.fileName}
                                </h4>
                                <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                                  <span>{formatFileSize(file.fileSize)}</span>
                                  <span>•</span>
                                  <span>
                                    Uploaded by {file.uploadedBy?.firstName} {file.uploadedBy?.lastName}
                                  </span>
                                  <span>•</span>
                                  <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex gap-2">
                                <a
                                  href={`http://localhost:5000${file.fileUrl}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 font-medium text-sm flex items-center gap-2"
                                >
                                  <Download className="h-4 w-4" />
                                  Download
                                </a>
                                <button
                                  onClick={() => handleDeleteFile(file._id, file.fileName)}
                                  className="px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 font-medium text-sm flex items-center gap-2"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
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

export default MaterialsManagement;
