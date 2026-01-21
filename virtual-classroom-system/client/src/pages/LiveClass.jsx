import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Video, VideoOff, Mic, MicOff, Users, MessageSquare, X, CheckCircle, PhoneOff, Monitor, UserPlus, RefreshCw, Clock, Plus, Share2, Copy } from 'lucide-react';
import io from 'socket.io-client';
import { classAPI } from '../utils/api';
import { getClassJoinLink } from '../config';
import cameraManager from '../utils/cameraManager';
import webrtcManager from '../utils/webrtcManager';
import SimpleWhiteboard from '../components/SimpleWhiteboard';

const LiveClass = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const [classData, setClassData] = useState(null);
  const [socket, setSocket] = useState(null);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [students, setStudents] = useState([]);
  const [stream, setStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(new Map());
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [screenStream, setScreenStream] = useState(null);
  const [cameraPermission, setCameraPermission] = useState(null);
  const [showCameraDialog, setShowCameraDialog] = useState(false);
  const [showExtendDialog, setShowExtendDialog] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [copied, setCopied] = useState(false);
  const [extensionMinutes, setExtensionMinutes] = useState(15);
  const [isExtending, setIsExtending] = useState(false);
  const videoRef = useRef(null);
  const user = JSON.parse(localStorage.getItem('user'));

  // Share functionality
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const getShareLink = () => {
    return getClassJoinLink(classData?.classCode);
  };

  // Check camera permissions
  const checkCameraPermissions = async () => {
    try {
      const result = await navigator.permissions.query({ name: 'camera' });
      setCameraPermission(result.state);
      return result.state;
    } catch (error) {
      console.log('Permission API not supported, assuming prompt needed');
      return 'prompt';
    }
  };

  // Manual camera permission request
  const requestCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      // Stop the stream immediately, we just wanted permission
      stream.getTracks().forEach(track => track.stop());
      
      setCameraPermission('granted');
      setShowCameraDialog(false);
      
      // Now start the actual camera
      requestCameraAndStart();
    } catch (error) {
      console.error('Camera permission denied:', error);
      setCameraPermission('denied');
      alert('Camera permission is required for live classes. Please allow camera access in your browser settings.');
    }
  };

  useEffect(() => {
    loadClassData();
    initializeSocket();
    
    // Check camera permissions first
    checkCameraPermissions().then(permission => {
      if (permission === 'granted') {
        requestCameraAndStart();
      } else {
        setShowCameraDialog(true);
      }
    });

    // Handle browser close/refresh
    const handleBeforeUnload = (e) => {
      webrtcManager.cleanup();
      if (socket) {
        socket.emit('end-live-class', { classId });
        socket.disconnect();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    // Cleanup function - runs when component unmounts
    return () => {
      console.log('Cleaning up live class...');
      
      // Cleanup WebRTC and camera
      webrtcManager.cleanup();
      cameraManager.stopAllStreams();
      
      // Disconnect socket and end live class
      if (socket) {
        socket.emit('end-live-class', { classId });
        socket.disconnect();
        console.log('Cleanup: Socket disconnected');
      }

      // Clear video element
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }

      // Remove event listener
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // Effect to handle stream assignment to video element
  useEffect(() => {
    if (stream && videoRef.current && !videoRef.current.srcObject) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(e => console.log('Video play error:', e));
    }
  }, [stream]);

  const requestCameraAndStart = async () => {
    try {
      console.log('🎥 Requesting camera permission...');
      
      // Check if mediaDevices is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API not supported in this browser');
      }
      
      // Request camera permission directly
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: true
      });
      
      console.log('✅ Camera stream obtained:', mediaStream);
      console.log('📹 Video tracks:', mediaStream.getVideoTracks());
      console.log('🎤 Audio tracks:', mediaStream.getAudioTracks());
      
      // Check if video track is enabled
      const videoTrack = mediaStream.getVideoTracks()[0];
      if (videoTrack) {
        console.log('📹 Video track state:', videoTrack.readyState);
        console.log('📹 Video track enabled:', videoTrack.enabled);
      }
      
setStream(mediaStream);      
      // Check if video element exists
      if (!videoRef.current) {
        console.error('❌ Video element not found');
        return;
      }
      

      
      videoRef.current.onplay = () => {
        console.log('▶️ Video is playing');
      };
      
      videoRef.current.onerror = (e) => {
        console.error('❌ Video error:', e);
      };
      
      videoRef.current.oncanplay = () => {
        console.log('✅ Video can play');
      };
      
      console.log('✅ Camera stream set to video element');
      
      // Initialize WebRTC with the stream
      try {
        await webrtcManager.startLocalStream({
          video: true,
          audio: true
        });
        console.log('🚀 WebRTC initialized successfully');
      } catch (webrtcError) {
        console.warn('⚠️ WebRTC initialization failed, but camera works:', webrtcError);
        // Continue with camera even if WebRTC fails
      }
      
      console.log('🚀 Camera and live class initialized successfully');
    } catch (error) {
      console.error('❌ Error accessing camera:', error);
      console.error('🔍 Error details:', error.name, error.message);
      
      // Show user-friendly error message
      if (error.name === 'NotAllowedError') {
        alert('Camera permission denied. Please allow camera access and refresh the page.');
      } else if (error.name === 'NotFoundError') {
        alert('No camera found. Please connect a camera and refresh the page.');
      } else if (error.name === 'NotReadableError') {
        alert('Camera is already in use by another application. Please close other apps using the camera.');
      } else {
        alert(`Camera error: ${error.message}. Please check permissions and refresh.`);
      }
    }
  };

  const loadClassData = async () => {
    try {
      const response = await classAPI.getById(classId);
      setClassData(response.data);
    } catch (error) {
      console.error('Error loading class:', error);
    }
  };

  const initializeSocket = () => {
    const newSocket = io('http://localhost:8000');
    setSocket(newSocket);

    // Initialize WebRTC manager
    webrtcManager.onRemoteStreamAdded = (userId, stream) => {
      setRemoteStreams(prev => new Map(prev.set(userId, stream)));
    };

    webrtcManager.onRemoteStreamRemoved = (userId) => {
      setRemoteStreams(prev => {
        const newMap = new Map(prev);
        newMap.delete(userId);
        return newMap;
      });
    };

    newSocket.on('connect', () => {
      console.log('Connected to server');
      
      // Join live class room
      newSocket.emit('start-live-class', {
        classId,
        teacherName: `${user.firstName} ${user.lastName}`
      });

      // Initialize WebRTC
      webrtcManager.initialize(newSocket, user.id, classId, true);
    });

    newSocket.on('student-joined', ({ name, count, userId }) => {
      setStudents(prev => [...prev, { name, userId }]);
      console.log(`${name} joined the class. Total: ${count}`);
    });

    newSocket.on('student-left', ({ count, userId }) => {
      setStudents(prev => prev.filter(s => s.userId !== userId));
      console.log(`Student left. Total: ${count}`);
    });

    // Handle automatic class ending when scheduled time is reached
    newSocket.on('class-ended', (data) => {
      console.log('Class automatically ended:', data);
      
      // Show notification to teacher
      if (user.role === 'teacher') {
        alert(`Class "${classData.title}" has ended automatically because the scheduled end time was reached.`);
        
        // Clean up and redirect to dashboard
        webrtcManager.cleanup();
        cameraManager.stopAllStreams();
        
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
        
        newSocket.disconnect();
        navigate('/teacher/dashboard');
      }
    });
  };

  const toggleVideo = () => {
    const enabled = !videoEnabled;
    setVideoEnabled(enabled);
    webrtcManager.toggleVideo(enabled);
  };

  const toggleAudio = () => {
    const enabled = !audioEnabled;
    setAudioEnabled(enabled);
    webrtcManager.toggleAudio(enabled);
  };

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      // Stop screen sharing
      stopScreenShare();
    } else {
      // Start screen sharing
      await startScreenShare();
    }
  };

  const startScreenShare = async () => {
    try {
      // Check browser compatibility
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        throw new Error('Screen sharing is not supported in this browser. Please use Chrome, Edge, or Firefox.');
      }

      // Check if we're in a secure context (HTTPS)
      if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
        throw new Error('Screen sharing requires a secure connection (HTTPS) or localhost.');
      }

      // Request screen sharing with specific options
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: 'always',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false,
        preferCurrentTab: false
      });

      // Check if we got a valid stream
      if (!screenStream || !screenStream.getVideoTracks().length) {
        throw new Error('No screen selected. Please choose a screen or window to share.');
      }

      setScreenStream(screenStream);
      setIsScreenSharing(true);

      // Add screen share track to WebRTC
      const videoTrack = screenStream.getVideoTracks()[0];
      webrtcManager.replaceVideoTrack(videoTrack);

      // Listen for screen share end
      videoTrack.onended = () => {
        stopScreenShare();
      };

      // Monitor track state changes
      videoTrack.addEventListener('mute', () => {
        console.log('Screen share track muted');
      });

      videoTrack.addEventListener('unmute', () => {
        console.log('Screen share track unmuted');
      });

      // Notify other participants
      if (socket) {
        socket.emit('screen-share-started', { classId });
      }

      console.log('Screen sharing started successfully');
      return true;
    } catch (error) {
      console.error('Error starting screen share:', error);
      
      // Handle specific error types
      let errorMessage = 'Failed to start screen sharing.';
      
      if (error.name === 'NotAllowedError') {
        errorMessage = 'Screen sharing permission denied. Please allow screen sharing when prompted and try again.';
      } else if (error.name === 'NotSupportedError') {
        errorMessage = 'Screen sharing is not supported in this browser. Please use Chrome, Edge, or Firefox.';
      } else if (error.name === 'AbortError') {
        errorMessage = 'Screen sharing was cancelled. Please try again.';
      } else if (error.name === 'NotReadableError') {
        errorMessage = 'Screen is already being used by another application. Please close other screen sharing apps and try again.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      alert(errorMessage);
      return false;
    }
  };

  const stopScreenShare = () => {
    if (screenStream) {
      screenStream.getTracks().forEach(track => track.stop());
      setScreenStream(null);
    }

    setIsScreenSharing(false);

    // Restore camera video
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        webrtcManager.replaceVideoTrack(videoTrack);
      }
    }

    // Notify other participants
    if (socket) {
      socket.emit('screen-share-stopped', { classId });
    }

    console.log('Screen sharing stopped');
  };

  const requestCameraAccess = () => {
    setShowCameraDialog(true);
  };

  const refreshCamera = async () => {
    try {
      // Stop current stream
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
      
      // Clear video element
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      
      // Request new stream
      await requestCameraAndStart();
    } catch (error) {
      console.error('Error refreshing camera:', error);
      alert('Failed to refresh camera. Please check camera permissions.');
    }
  };

  const endClass = () => {
    if (window.confirm('End live class? All students will be disconnected.')) {
      // Stop WebRTC and camera
      webrtcManager.cleanup();
      
      // Disconnect socket
      if (socket) {
        socket.emit('end-live-class', { classId });
        socket.disconnect();
      }
      
      // Clear video element
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      
      navigate('/teacher/dashboard');
    }
  };

  const extendClassTime = async () => {
    setIsExtending(true);
    try {
      // Call API to extend class time
      const response = await classAPI.extendClassTime(classId, extensionMinutes);
      
      // Emit socket event to notify all participants
      if (socket) {
        socket.emit('extend-class-time', { classId, extensionMinutes });
      }
      
      // Update local class data
      setClassData(response.data.class);
      
      // Close dialog
      setShowExtendDialog(false);
      
      // Show success message
      alert(`Class time extended by ${extensionMinutes} minutes. New end time: ${response.data.newEndTime}`);
    } catch (error) {
      console.error('Error extending class time:', error);
      alert(error.response?.data?.message || 'Failed to extend class time');
    } finally {
      setIsExtending(false);
    }
  };

  if (!classData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-white">{classData.title} - Live Class</h1>
              <p className="text-sm text-gray-400">Teaching as {user.firstName} {user.lastName}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-green-600 rounded-lg">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                <span className="text-white text-sm font-medium">LIVE</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-gray-700 rounded-lg">
                <Users className="h-5 w-5 text-white" />
                <span className="text-white font-medium">{students.length}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video Grid Section */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800 rounded-xl overflow-hidden shadow-2xl">
              <div className="grid grid-cols-2 gap-2 p-2 min-h-[400px]">
                {/* Teacher's Video */}
                <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                    style={{ transform: 'scaleX(-1)' }} // Mirror effect for natural view
                  />
                  {!videoEnabled && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                      <div className="text-center">
                        <VideoOff className="h-8 w-8 text-gray-500 mx-auto mb-2" />
                        <p className="text-gray-400 text-sm">Camera Off</p>
                      </div>
                    </div>
                  )}
                  <div className="absolute top-2 left-2 px-2 py-1 bg-blue-600 text-white text-xs font-medium rounded">
                    You (Teacher)
                  </div>
                  {/* Debug info overlay */}
                  <div className="absolute bottom-2 right-2 px-2 py-1 bg-black bg-opacity-50 text-white text-xs rounded">
                    {stream ? '📹 Stream Active' : '❌ No Stream'}
                  </div>
                </div>

                {/* Student Videos */}
                {Array.from(remoteStreams.entries()).map(([userId, stream]) => (
                  <div key={userId} className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
                    <video
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                      ref={(videoEl) => {
                        if (videoEl && videoEl.srcObject !== stream) {
                          videoEl.srcObject = stream;
                        }
                      }}
                    />
                    <div className="absolute top-2 left-2 px-2 py-1 bg-green-600 text-white text-xs font-medium rounded">
                      Student
                    </div>
                  </div>
                ))}

                {/* Empty slots for demo */}
                {[...Array(Math.max(0, 3 - remoteStreams.size))].map((_, index) => (
                  <div key={`empty-${index}`} className="relative aspect-video bg-gray-900 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <UserPlus className="h-8 w-8 text-gray-600 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">Waiting for student...</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Control Bar */}
              <div className="bg-gray-700 p-4 flex items-center justify-center gap-4">
                <button
                  onClick={toggleVideo}
                  className={`p-3 rounded-full ${
                    videoEnabled ? 'bg-gray-600 hover:bg-gray-500' : 'bg-red-600 hover:bg-red-700'
                  } transition-colors`}
                >
                  {videoEnabled ? (
                    <Video className="h-5 w-5 text-white" />
                  ) : (
                    <VideoOff className="h-5 w-5 text-white" />
                  )}
                </button>
                <button
                  onClick={toggleAudio}
                  className={`p-3 rounded-full ${
                    audioEnabled ? 'bg-gray-600 hover:bg-gray-500' : 'bg-red-600 hover:bg-red-700'
                  } transition-colors`}
                >
                  {audioEnabled ? (
                    <Mic className="h-5 w-5 text-white" />
                  ) : (
                    <MicOff className="h-5 w-5 text-white" />
                  )}
                </button>
                {!stream && (
                  <button
                    onClick={requestCameraAccess}
                    className="p-3 rounded-full bg-blue-600 hover:bg-blue-700 transition-colors"
                    title="Request Camera Access"
                  >
                    <Video className="h-5 w-5 text-white" />
                  </button>
                )}
                <button
                  onClick={refreshCamera}
                  className="p-3 rounded-full bg-green-600 hover:bg-green-700 transition-colors"
                  title="Refresh Camera"
                >
                  <RefreshCw className="h-5 w-5 text-white" />
                </button>
                <button
                  onClick={toggleScreenShare}
                  className={`p-3 rounded-full ${
                    isScreenSharing ? 'bg-orange-600 hover:bg-orange-700' : 'bg-gray-600 hover:bg-gray-500'
                  } transition-colors`}
                  title={isScreenSharing ? "Stop Screen Share" : "Start Screen Share"}
                >
                  <Monitor className="h-5 w-5 text-white" />
                </button>
                <button
                  onClick={() => setShowExtendDialog(true)}
                  className="p-3 rounded-full bg-purple-600 hover:bg-purple-700 transition-colors"
                  title="Extend Class Time"
                >
                  <Clock className="h-5 w-5 text-white" />
                </button>
                <button
                  onClick={() => setShowShareDialog(true)}
                  className="p-3 rounded-full bg-blue-600 hover:bg-blue-700 transition-colors"
                  title="Share Class"
                >
                  <Share2 className="h-5 w-5 text-white" />
                </button>
                <button
                  onClick={endClass}
                  className="p-3 rounded-full bg-red-600 hover:bg-red-700 transition-colors"
                >
                  <PhoneOff className="h-5 w-5 text-white" />
                </button>
              </div>
            </div>

            {/* Class Info */}
            <div className="mt-4 bg-gray-800 rounded-xl p-4">
              <h3 className="text-white font-semibold mb-2">Class Information</h3>
              <p className="text-gray-400 text-sm">{classData.description}</p>
              <div className="mt-3 flex gap-4 text-sm">
                <span className="text-gray-400">Subject: <span className="text-white">{classData.subject}</span></span>
                <span className="text-gray-400">Code: <span className="text-white font-mono">{classData.classCode}</span></span>
              </div>
            </div>
          </div>

          {/* Whiteboard Panel */}
          <div className="lg:col-span-1">
            <SimpleWhiteboard socket={socket} classId={classId} isTeacher={user?.role === 'teacher'} />
          </div>
        </div>
      </main>
      
      {/* Camera Permission Dialog */}
      {showCameraDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <Video className="h-16 w-16 text-blue-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Camera Access Required</h3>
              <p className="text-gray-600">
                Live classes require camera and microphone access to share your video with students.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">To enable camera access:</h4>
                <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                  <li>Click "Allow Camera" below</li>
                  <li>When prompted by browser, click "Allow"</li>
                  <li>Grant access to both camera and microphone</li>
                </ol>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => navigate('/teacher/dashboard')}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={requestCameraPermission}
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Video className="h-5 w-5" />
                  Allow Camera
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Extend Class Time Dialog */}
      {showExtendDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <Clock className="h-16 w-16 text-purple-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Extend Class Time</h3>
              <p className="text-gray-600">
                Add more time to your live class session.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-900 mb-2">Current class time:</h4>
                <p className="text-purple-800 text-sm">
                  Ends at: {classData?.endTime || 'Not set'}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Extension Time (minutes)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[15, 30, 45, 60, 90, 120].map((minutes) => (
                    <button
                      key={minutes}
                      onClick={() => setExtensionMinutes(minutes)}
                      className={`p-3 rounded-lg border-2 transition-colors ${
                        extensionMinutes === minutes
                          ? 'border-purple-600 bg-purple-600 text-white'
                          : 'border-gray-300 hover:border-purple-400 text-gray-700'
                      }`}
                    >
                      {minutes} min
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowExtendDialog(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={isExtending}
                >
                  Cancel
                </button>
                <button
                  onClick={extendClassTime}
                  disabled={isExtending}
                  className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isExtending ? (
                    <>
                      <RefreshCw className="h-5 w-5 animate-spin" />
                      Extending...
                    </>
                  ) : (
                    <>
                      <Plus className="h-5 w-5" />
                      Extend {extensionMinutes} min
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Share Class Dialog */}
      {showShareDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <Share2 className="h-16 w-16 text-blue-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Share Class</h3>
              <p className="text-gray-600">
                Share this class with students to allow them to join from any device.
              </p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class Code
                </label>
                <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                  <span className="font-mono text-lg">{classData?.classCode}</span>
                  <button
                    onClick={() => copyToClipboard(classData?.classCode)}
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
              
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-blue-800">
                  Students can join from any phone, tablet, or computer using this code or link.
                </p>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowShareDialog(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveClass;
