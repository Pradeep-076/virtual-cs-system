import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Users, Video, MessageSquare, FileText, Award, Brain } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <GraduationCap className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Virtual Classroom</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h2 className="text-5xl font-extrabold text-gray-900 mb-6">
            Welcome to Virtual Classroom System
          </h2>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            A complete platform for synchronous learning with live lectures, real-time chat, 
            file sharing, and AI-powered attendance tracking
          </p>
          
          {/* Login Buttons */}
          <div className="flex justify-center gap-6 mb-20">
            <button
              onClick={() => navigate('/student/login')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2"
            >
              <Users className="h-6 w-6" />
              Student Login
            </button>
            <button
              onClick={() => navigate('/teacher/login')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-lg text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2"
            >
              <GraduationCap className="h-6 w-6" />
              Teacher Login
            </button>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-16">
            <FeatureCard
              icon={<Video className="h-8 w-8 text-blue-600" />}
              title="Live Lectures"
              description="HD video streaming with screen sharing and recording capabilities"
            />
            <FeatureCard
              icon={<MessageSquare className="h-8 w-8 text-green-600" />}
              title="Real-time Chat"
              description="Group discussions and private messaging for seamless communication"
            />
            <FeatureCard
              icon={<FileText className="h-8 w-8 text-purple-600" />}
              title="File Sharing"
              description="Upload, download, and manage study materials effortlessly"
            />
            <FeatureCard
              icon={<Award className="h-8 w-8 text-orange-600" />}
              title="Evaluations"
              description="Live quizzes, assignments, and comprehensive grade management"
            />
          </div>

          {/* AI Feature Highlight */}
          <div className="mt-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white">
            <div className="flex items-center justify-center gap-4 mb-4">
              <Brain className="h-12 w-12" />
              <h3 className="text-3xl font-bold">AI-Powered Attendance</h3>
            </div>
            <p className="text-lg text-blue-100 max-w-2xl mx-auto">
              Advanced face recognition technology automatically marks attendance, 
              ensuring accuracy and eliminating manual errors
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-200">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
};

export default LandingPage;
