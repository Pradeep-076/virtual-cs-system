import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, ArrowLeft, Users, Mail, User, Trash2, BookOpen } from 'lucide-react';
import { classAPI } from '../utils/api';

const StudentManagement = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadClasses();
  }, []);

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

  const handleRemoveStudent = async (studentId, studentName) => {
    if (!window.confirm(`Remove ${studentName} from this class?`)) {
      return;
    }

    try {
      await classAPI.removeStudent(selectedClass._id, studentId);
      // Reload classes to update student list
      loadClasses();
      alert('Student removed successfully!');
    } catch (error) {
      console.error('Error removing student:', error);
      alert('Failed to remove student');
    }
  };

  const getTotalStudents = () => {
    return classes.reduce((sum, c) => sum + (c.students?.length || 0), 0);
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
                <Users className="h-8 w-8 text-green-600" />
                <h1 className="text-2xl font-bold text-gray-900">Student Management</h1>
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
            <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Classes Yet</h3>
            <p className="text-gray-600 mb-6">Create a class first to manage students</p>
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
              <div className="bg-white rounded-xl shadow-md p-4 mb-4">
                <h3 className="font-semibold text-gray-900 mb-4">Your Classes</h3>
                <div className="space-y-2">
                  {classes.map((classItem) => (
                    <button
                      key={classItem._id}
                      onClick={() => setSelectedClass(classItem)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        selectedClass?._id === classItem._id
                          ? 'bg-green-50 border-2 border-green-500'
                          : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                      }`}
                    >
                      <p className="font-semibold text-sm">{classItem.title}</p>
                      <p className="text-xs text-gray-600">{classItem.subject}</p>
                      <p className="text-xs text-green-600 mt-1">
                        {classItem.students?.length || 0} students
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Statistics Card */}
              <div className="bg-white rounded-xl shadow-md p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Overview</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total Classes</span>
                    <span className="font-bold text-gray-900">{classes.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total Students</span>
                    <span className="font-bold text-green-600">{getTotalStudents()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Avg per Class</span>
                    <span className="font-bold text-gray-900">
                      {classes.length > 0 ? Math.round(getTotalStudents() / classes.length) : 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Students Content */}
            <div className="lg:col-span-3">
              {selectedClass && (
                <>
                  {/* Class Header */}
                  <div className="bg-white rounded-xl shadow-md p-6 mb-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">{selectedClass.title}</h2>
                        <p className="text-gray-600">{selectedClass.subject}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-sm text-gray-500">
                            Class Code: <span className="font-mono font-semibold">{selectedClass.classCode}</span>
                          </span>
                          <span className="text-sm text-gray-500">•</span>
                          <span className="text-sm text-green-600 font-semibold">
                            {selectedClass.students?.length || 0} Students Enrolled
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => navigate(`/class/${selectedClass._id}`)}
                        className="px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 font-medium text-sm"
                      >
                        View Class
                      </button>
                    </div>
                  </div>

                  {/* Students List */}
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">
                      Enrolled Students ({selectedClass.students?.length || 0})
                    </h3>

                    {!selectedClass.students || selectedClass.students.length === 0 ? (
                      <div className="text-center py-12">
                        <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 mb-2">No students enrolled yet</p>
                        <p className="text-sm text-gray-400 mb-4">
                          Share the class code <span className="font-mono font-semibold">{selectedClass.classCode}</span> with students
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selectedClass.students.map((student, index) => (
                          <div
                            key={student._id}
                            className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all"
                          >
                            <div className="flex items-center gap-4">
                              {/* Student Number */}
                              <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                <span className="font-bold text-green-700">{index + 1}</span>
                              </div>

                              {/* Student Avatar */}
                              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
                                <User className="h-6 w-6 text-white" />
                              </div>

                              {/* Student Info */}
                              <div className="flex-1 min-w-0">
                                <h4 className="font-semibold text-lg text-gray-900">
                                  {student.firstName} {student.lastName}
                                </h4>
                                <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                                  <div className="flex items-center gap-1">
                                    <Mail className="h-4 w-4" />
                                    <span>{student.email}</span>
                                  </div>
                                  {student.studentId && (
                                    <>
                                      <span>•</span>
                                      <span>ID: {student.studentId}</span>
                                    </>
                                  )}
                                  {student.department && (
                                    <>
                                      <span>•</span>
                                      <span>{student.department}</span>
                                    </>
                                  )}
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleRemoveStudent(student._id, `${student.firstName} ${student.lastName}`)}
                                  className="px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 font-medium text-sm flex items-center gap-2"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Remove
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

export default StudentManagement;
