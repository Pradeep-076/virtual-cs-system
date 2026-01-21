import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, ArrowLeft, Send, User } from 'lucide-react';
import { classAPI, messageAPI } from '../utils/api';

const StudentMessages = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadClasses();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      loadMessages(selectedClass._id);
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

  const loadMessages = async (classId) => {
    try {
      const response = await messageAPI.getMessages(classId);
      setMessages(response.data);
    } catch (error) {
      console.error('Error loading messages:', error);
      setMessages([]);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await messageAPI.sendMessage({
        classId: selectedClass._id,
        content: newMessage,
        messageType: 'text'
      });
      setNewMessage('');
      loadMessages(selectedClass._id);
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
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
                <MessageSquare className="h-8 w-8 text-green-600" />
                <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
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
            <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Classes Enrolled</h3>
            <p className="text-gray-600 mb-6">Join a class first to chat with teachers and classmates</p>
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
              <div className="bg-white rounded-xl shadow-md p-4">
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
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Messages Content */}
            <div className="lg:col-span-3">
              {selectedClass && (
                <div className="bg-white rounded-xl shadow-md flex flex-col h-[600px]">
                  {/* Chat Header */}
                  <div className="p-4 border-b">
                    <h2 className="text-xl font-bold text-gray-900">{selectedClass.title}</h2>
                    <p className="text-sm text-gray-600">{selectedClass.subject}</p>
                  </div>

                  {/* Messages List */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 ? (
                      <div className="text-center py-12">
                        <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm">No messages yet</p>
                        <p className="text-gray-400 text-xs mt-1">Start the conversation!</p>
                      </div>
                    ) : (
                      messages.map((message) => {
                        const isOwnMessage = message.sender._id === user.id;
                        return (
                          <div
                            key={message._id}
                            className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`max-w-[70%] ${isOwnMessage ? 'order-2' : 'order-1'}`}>
                              <div className="flex items-center gap-2 mb-1">
                                {!isOwnMessage && <User className="h-4 w-4 text-gray-500" />}
                                <span className="text-xs text-gray-600">
                                  {isOwnMessage ? 'You' : `${message.sender.firstName} ${message.sender.lastName}`}
                                </span>
                                <span className="text-xs text-gray-400">
                                  {new Date(message.createdAt).toLocaleTimeString()}
                                </span>
                              </div>
                              <div
                                className={`p-3 rounded-lg ${
                                  isOwnMessage
                                    ? 'bg-green-600 text-white'
                                    : 'bg-gray-100 text-gray-900'
                                }`}
                              >
                                <p className="text-sm">{message.content}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <Send className="h-5 w-5" />
                        Send
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentMessages;
