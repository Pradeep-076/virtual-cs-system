import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { GraduationCap, ArrowLeft, Key, AlertCircle, Users, LogIn } from 'lucide-react';
import { classAPI } from '../utils/api';

const JoinClass = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [classCode, setClassCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Check if user is authenticated and is a student
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');
  const codeFromUrl = searchParams.get('code');
  
  // If not authenticated, show login prompt instead of immediate redirect
  if (!user || !token || user.role !== 'student') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-xl p-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h2>
            <p className="text-gray-600 mb-6">
              You need to log in as a student to join this class.
            </p>
            
            {codeFromUrl && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6">
                <p className="text-sm text-blue-800">
                  <strong>Class Code:</strong> {codeFromUrl}
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  This code will be automatically filled after you log in
                </p>
              </div>
            )}
            
            <div className="space-y-3">
              <button
                onClick={() => navigate(`/student/login?code=${codeFromUrl}`)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <LogIn className="h-5 w-5" />
                Student Login
              </button>
              
              <button
                onClick={() => navigate('/')}
                className="w-full px-4 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  useEffect(() => {
    const codeFromUrl = searchParams.get('code');
    if (codeFromUrl) {
      setClassCode(codeFromUrl.toUpperCase());
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!classCode.trim()) {
      setError('Please enter a class code');
      setLoading(false);
      return;
    }

    try {
      console.log('Attempting to join class with code:', classCode.toUpperCase());
      const response = await classAPI.joinClass(classCode.toUpperCase());
      console.log('Join class response:', response);
      
      setSuccess(`Successfully joined ${response.data.class.title}!`);
      
      setTimeout(() => {
        navigate('/student/dashboard');
      }, 2000);
    } catch (err) {
      console.error('Join class error:', err);
      console.error('Error response:', err.response);
      
      const errorMessage = err.response?.data?.message || err.message || 'Failed to join class';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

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
              <GraduationCap className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Join Class</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl shadow-md p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Key className="h-8 w-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Enter Class Code</h2>
            <p className="text-gray-600">
              Ask your teacher for the class code to join
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 text-sm">{success}</p>
              </div>
            )}

            {/* Class Code Input */}
            <div>
              <label htmlFor="classCode" className="block text-sm font-medium text-gray-700 mb-2">
                Class Code
              </label>
              <input
                type="text"
                id="classCode"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                required
                maxLength="6"
                className="w-full px-4 py-4 text-center text-2xl font-bold tracking-widest border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none uppercase"
                placeholder="ABC123"
              />
              <p className="mt-2 text-sm text-gray-500 text-center">
                Enter the 6-character code provided by your teacher
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || classCode.length !== 6}
              className="w-full px-6 py-4 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Joining...' : 'Join Class'}
            </button>
          </form>

          {/* Info Box */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">How to join a class:</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm text-blue-800">
              <li>Get the class code from your teacher</li>
              <li>Enter the 6-character code above</li>
              <li>Click "Join Class" to enroll</li>
              <li>Access class materials and assignments</li>
            </ol>
          </div>
        </div>
      </main>
    </div>
  );
};

export default JoinClass;
