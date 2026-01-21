import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Video, Send, Users, PhoneOff, Camera, VideoOff, Mic, MicOff, UserPlus, Share2, Copy, QrCode } from 'lucide-react';
import io from 'socket.io-client';
import * as faceapi from 'face-api.js';
import { classAPI, attendanceAPI, classSessionAPI } from '../utils/api';
import { getClassJoinLink } from '../config';
import QRCode from 'qrcode';
import cameraManager from '../utils/cameraManager';
import webrtcManager from '../utils/webrtcManager';
import SimpleWhiteboard from '../components/SimpleWhiteboard';

const JoinLiveClass = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const [classData, setClassData] = useState(null);
  const [socket, setSocket] = useState(null);
  const [studentCount, setStudentCount] = useState(0);
  const [attendanceMarked, setAttendanceMarked] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [stream, setStream] = useState(null);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [teacherStream, setTeacherStream] = useState(null);
  const videoRef = useRef(null);
  const attendanceVideoRef = useRef(null);
  const teacherVideoRef = useRef(null);
  const canvasRef = useRef(null);
  const user = JSON.parse(localStorage.getItem('user'));

  // Share functionality state
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');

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

  const shareOnWhatsApp = () => {
    const message = `Join my live class: ${classData?.title}\nClass Code: ${classData?.classCode}\nJoin Link: ${getShareLink()}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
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
    initializeSocket();
    loadFaceAPIModels();
    
    // Request camera permission and start class
    requestCameraAndStart();

    return () => {
      // Cleanup WebRTC and camera
      webrtcManager.cleanup();
      
      // Clear video elements
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      if (attendanceVideoRef.current) {
        attendanceVideoRef.current.srcObject = null;
      }
      if (teacherVideoRef.current) {
        teacherVideoRef.current.srcObject = null;
      }
      
      // Disconnect socket
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  const requestCameraAndStart = async () => {
    try {
      console.log('🎥 Student requesting camera permission...');
      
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
      
      console.log('✅ Student camera stream obtained:', mediaStream);
      console.log('📹 Video tracks:', mediaStream.getVideoTracks());
      console.log('🎤 Audio tracks:', mediaStream.getAudioTracks());
      
      // Check if video track is enabled
      const videoTrack = mediaStream.getVideoTracks()[0];
      if (videoTrack) {
        console.log('📹 Student video track state:', videoTrack.readyState);
        console.log('📹 Student video track enabled:', videoTrack.enabled);
      }
      
      setStream(mediaStream);
      
      // Set stream immediately to main video element
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          console.log('🎬 Student main video metadata loaded');
          videoRef.current.play().then(() => {
            console.log('▶️ Student main video started playing');
          }).catch(e => console.log('❌ Student main video play error:', e));
        };
        console.log('✅ Student camera stream set to main video element');
      }
      
      // Set stream to attendance video element
      if (attendanceVideoRef.current) {
        attendanceVideoRef.current.srcObject = mediaStream;
        attendanceVideoRef.current.onloadedmetadata = () => {
          console.log('🎬 Student attendance video metadata loaded');
          attendanceVideoRef.current.play().then(() => {
            console.log('▶️ Student attendance video started playing');
          }).catch(e => console.log('❌ Student attendance video play error:', e));
        };
        console.log('✅ Student camera stream set to attendance video element');
      }
      
      // Initialize WebRTC with the stream
      try {
        await webrtcManager.startLocalStream({
          video: true,
          audio: true
        });
        console.log('🚀 Student WebRTC initialized successfully');
      } catch (webrtcError) {
        console.warn('⚠️ Student WebRTC initialization failed, but camera works:', webrtcError);
        // Continue with camera even if WebRTC fails
      }
      
      console.log('🚀 Student camera and live class initialized successfully');
    } catch (error) {
      console.error('❌ Student error accessing camera:', error);
      console.error('🔍 Student error details:', error.name, error.message);
      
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

  const loadFaceAPIModels = async () => {
    try {
      const MODEL_URL = '/models';
      await faceapi.nets.tinyFaceDetector.loadFromUri(`${MODEL_URL}/tiny_face_detector`);
      await faceapi.nets.faceLandmark68Net.loadFromUri(`${MODEL_URL}/face_landmark_68`);
      // Face recognition model is optional for basic detection
      // await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
      setModelsLoaded(true);
      console.log('Face API models loaded successfully');
    } catch (error) {
      console.error('Error loading face API models:', error);
      alert('Failed to load AI models. Attendance will be marked manually.');
    }
  };

  const stopCamera = () => {
    cameraManager.stopAllStreams();
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject = null;
    }
    if (attendanceVideoRef.current && attendanceVideoRef.current.srcObject) {
      attendanceVideoRef.current.srcObject = null;
    }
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

  const detectFaceAndMarkAttendance = async () => {
    if (!modelsLoaded || !videoRef.current || attendanceMarked) return;

    try {
      const detections = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks();

      if (detections) {
        setFaceDetected(true);
        
        // Create a simple face descriptor from landmarks for identification
        const landmarks = detections.landmarks.positions;
        const simpleFaceDescriptor = landmarks.slice(0, 10).map(p => [p.x, p.y]).flat();
        
        // Store face detection data in database
        await classSessionAPI.storeFaceDetection(
          classId,
          true,
          detections.detection.score,
          simpleFaceDescriptor
        );

        // Mark attendance with AI
        await attendanceAPI.markAttendance({
          classId,
          status: 'present',
          markedBy: 'ai',
          confidence: detections.detection.score,
          faceDescriptor: simpleFaceDescriptor,
          sessionId: `live-${classId}-${new Date().toISOString().split('T')[0]}`
        });

        setAttendanceMarked(true);
        console.log('Face detection data stored - Confidence:', detections.detection.score);
      } else {
        setFaceDetected(false);
        
        // Store face not detected data
        await classSessionAPI.storeFaceDetection(
          classId,
          false,
          0,
          []
        );
      }
    } catch (error) {
      console.error('Error detecting face:', error);
    }
  };

  // Run face detection every 5 seconds
  useEffect(() => {
    if (modelsLoaded && !attendanceMarked) {
      const interval = setInterval(() => {
        detectFaceAndMarkAttendance();
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [modelsLoaded, attendanceMarked]);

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
      if (userId !== user.id) {
        setTeacherStream(stream);
      }
    };

    webrtcManager.onRemoteStreamRemoved = (userId) => {
      if (userId !== user.id) {
        setTeacherStream(null);
      }
    };

    newSocket.on('connect', () => {
      console.log('Connected to server');
      
      // Join live class room
      newSocket.emit('join-live-class', {
        classId,
        studentName: `${user.firstName} ${user.lastName}`,
        studentId: user.id
      });

      // Track class join time
      classSessionAPI.joinClass(classId).then(response => {
        console.log('Class session started:', response.data);
      }).catch(error => {
        console.error('Failed to track class session:', error);
      });

      // Initialize WebRTC
      webrtcManager.initialize(newSocket, user.id, classId, false);
    });

    newSocket.on('class-ended', (data) => {
      console.log('Class automatically ended:', data);
      
      // Show appropriate message based on how class ended
      const message = data?.message || 'The teacher has ended the live class.';
      alert(message);
      
      // Clean up and redirect to dashboard
      webrtcManager.cleanup();
      cameraManager.stopAllStreams();
      
      // Clear video elements
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      if (attendanceVideoRef.current) {
        attendanceVideoRef.current.srcObject = null;
      }
      if (teacherVideoRef.current) {
        teacherVideoRef.current.srcObject = null;
      }
      
      // Disconnect socket
      newSocket.disconnect();
      
      navigate('/student/dashboard');
    });

    // Handle class time extension
    newSocket.on('class-time-extended', (data) => {
      console.log('Class time extended:', data);
      
      // Show notification to student
      alert(data.message || 'Class time has been extended!');
      
      // Update class data if needed
      if (data.classId === classId) {
        // You could update local state here if needed
        console.log(`Class extended by ${data.extensionMinutes} minutes`);
      }
    });
  };

  const leaveClass = () => {
    if (window.confirm('Leave live class?')) {
      // Track class leave time
      classSessionAPI.leaveClass(classId).then(response => {
        console.log('Class session ended:', response.data);
      }).catch(error => {
        console.error('Failed to end class session:', error);
      });

      // Cleanup WebRTC and camera
      webrtcManager.cleanup();
      
      // Clear video elements
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      if (attendanceVideoRef.current) {
        attendanceVideoRef.current.srcObject = null;
      }
      if (teacherVideoRef.current) {
        teacherVideoRef.current.srcObject = null;
      }
      
      // Disconnect socket
      if (socket) {
        socket.disconnect();
      }
      
      navigate('/student/dashboard');
    }
  };

  if (!classData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <p className="text-gray-400">Loading...</p>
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
              <p className="text-sm text-gray-400">Attending as {user.firstName} {user.lastName}</p>
            </div>
            <div className="flex items-center gap-4">
              {attendanceMarked ? (
                <div className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-white" />
                  <span className="text-white text-sm font-medium">Attendance Marked</span>
                </div>
              ) : faceDetected ? (
                <div className="flex items-center gap-2 px-4 py-2 bg-yellow-600 rounded-lg">
                  <Camera className="h-5 w-5 text-white animate-pulse" />
                  <span className="text-white text-sm font-medium">Detecting Face...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-600 rounded-lg">
                  <Camera className="h-5 w-5 text-white" />
                  <span className="text-white text-sm font-medium">Face Not Detected</span>
                </div>
              )}
              <div className="flex items-center gap-2 px-4 py-2 bg-green-600 rounded-lg">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                <span className="text-white text-sm font-medium">LIVE</span>
              </div>
              <button
                onClick={leaveClass}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
              >
                <PhoneOff className="h-5 w-5 text-white" />
                <span className="text-white text-sm font-medium">Leave</span>
              </button>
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
                  {teacherStream ? (
                    <video
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                      ref={(videoEl) => {
                        // Store the ref for direct access
                        teacherVideoRef.current = videoEl;
                        // Set the stream when element is available
                        if (videoEl && videoEl.srcObject !== teacherStream) {
                          videoEl.srcObject = teacherStream;
                        }
                      }}
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <UserPlus className="h-8 w-8 text-gray-600 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm">Waiting for teacher...</p>
                      </div>
                    </div>
                  )}
                  <div className="absolute top-2 left-2 px-2 py-1 bg-blue-600 text-white text-xs font-medium rounded">
                    Teacher
                  </div>
                </div>

                {/* Student's Video */}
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
                  <div className="absolute top-2 left-2 px-2 py-1 bg-green-600 text-white text-xs font-medium rounded">
                    You
                  </div>
                  {/* Debug info overlay */}
                  <div className="absolute bottom-2 right-2 px-2 py-1 bg-black bg-opacity-50 text-white text-xs rounded">
                    {stream ? '📹 Stream Active' : '❌ No Stream'}
                  </div>
                </div>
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
                <button
                  onClick={() => setShowShareDialog(true)}
                  className="p-3 rounded-full bg-blue-600 hover:bg-blue-700 transition-colors"
                  title="Share Class"
                >
                  <Share2 className="h-5 w-5 text-white" />
                </button>
                <button
                  onClick={leaveClass}
                  className="p-3 rounded-full bg-red-600 hover:bg-red-700 transition-colors"
                >
                  <PhoneOff className="h-5 w-5 text-white" />
                </button>
              </div>
            </div>

            {/* AI Attendance Camera */}
            <div className="mt-4 bg-gray-800 rounded-xl p-4">
              <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                <Camera className="h-5 w-5" />
                AI Attendance System
              </h3>
              <div className="relative">
                <video
                  ref={attendanceVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-32 object-cover rounded-lg bg-black"
                  onLoadedMetadata={() => console.log('Attendance video loaded')}
                />
                <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
                {attendanceMarked && (
                  <div className="absolute top-2 right-2 px-3 py-1 bg-green-600 text-white text-xs font-medium rounded-full flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Verified
                  </div>
                )}
              </div>
              <p className="text-gray-400 text-xs mt-2">
                {attendanceMarked 
                  ? '✓ Your attendance has been marked automatically'
                  : 'Position your face in the camera for automatic attendance'}
              </p>
            </div>

            {/* Class Info */}
            <div className="mt-4 bg-gray-800 rounded-xl p-4">
              <h3 className="text-white font-semibold mb-2">About This Class</h3>
              <p className="text-gray-400 text-sm">{classData.description}</p>
              <div className="mt-3 flex gap-4 text-sm">
                <span className="text-gray-400">Subject: <span className="text-white">{classData.subject}</span></span>
                <span className="text-gray-400">Teacher: <span className="text-white">{classData.teacher?.firstName} {classData.teacher?.lastName}</span></span>
              </div>
            </div>

            {/* Whiteboard Panel */}
            <div className="mt-4">
              <SimpleWhiteboard socket={socket} classId={classId} isTeacher={false} />
            </div>
          </div>
        </div>
      </main>

      {/* Share Class Dialog */}
      {showShareDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <Share2 className="h-16 w-16 text-blue-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Share Live Class</h3>
              <p className="text-gray-600">
                Share this live class with students to allow them to join from any device.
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
              
              <div className="bg-green-50 p-3 rounded-lg">
                <p className="text-sm text-green-800">
                  Students can join this live class from any phone, tablet, or computer.
                </p>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={shareOnWhatsApp}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Share2 className="h-4 w-4" />
                  Share on WhatsApp
                </button>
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

export default JoinLiveClass;
