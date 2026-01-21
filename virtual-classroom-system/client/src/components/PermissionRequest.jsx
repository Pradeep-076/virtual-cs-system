import React, { useState, useEffect } from 'react';
import { Camera, Mic, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';

const PermissionRequest = ({ onPermissionGranted, requiredPermissions = ['camera', 'microphone'] }) => {
  const [permissions, setPermissions] = useState({
    camera: 'prompt',
    microphone: 'prompt'
  });
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    setIsChecking(true);
    setError('');
    
    try {
      const cameraPermission = await navigator.permissions.query({ name: 'camera' });
      const micPermission = await navigator.permissions.query({ name: 'microphone' });
      
      setPermissions({
        camera: cameraPermission.state,
        microphone: micPermission.state
      });

      // Listen for permission changes
      cameraPermission.addEventListener('change', () => {
        setPermissions(prev => ({ ...prev, camera: cameraPermission.state }));
      });
      
      micPermission.addEventListener('change', () => {
        setPermissions(prev => ({ ...prev, microphone: micPermission.state }));
      });

    } catch (err) {
      console.warn('Permission API not supported:', err);
      // Fallback: Try to get media to check permissions
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        stream.getTracks().forEach(track => track.stop());
        setPermissions({ camera: 'granted', microphone: 'granted' });
      } catch (mediaError) {
        setPermissions({ camera: 'denied', microphone: 'denied' });
      }
    }
    
    setIsChecking(false);
  };

  const requestPermissions = async () => {
    setError('');
    setIsChecking(true);

    try {
      const constraints = {};
      if (requiredPermissions.includes('camera')) {
        constraints.video = {
          width: { ideal: 1280 },
          height: { ideal: 720 }
        };
      }
      if (requiredPermissions.includes('microphone')) {
        constraints.audio = {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        };
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      // Stop the stream immediately after getting permission
      stream.getTracks().forEach(track => track.stop());
      
      // Update permissions status
      await checkPermissions();
      
      // Notify parent component
      if (onPermissionGranted) {
        onPermissionGranted();
      }

    } catch (err) {
      console.error('Permission request failed:', err);
      setError(getErrorMessage(err));
      setIsChecking(false);
    }
  };

  const getErrorMessage = (error) => {
    switch (error.name) {
      case 'NotAllowedError':
        return 'Camera/Microphone access was denied. Please allow access in your browser settings.';
      case 'NotFoundError':
        return 'No camera or microphone found. Please connect a device.';
      case 'NotReadableError':
        return 'Camera/Microphone is already in use by another application.';
      case 'OverconstrainedError':
        return 'Camera/Microphone does not meet the required constraints.';
      case 'SecurityError':
        return 'Security restrictions prevent access to camera/microphone.';
      default:
        return 'Failed to access camera/microphone. Please check permissions.';
    }
  };

  const allGranted = requiredPermissions.every(perm => permissions[perm] === 'granted');
  const someDenied = requiredPermissions.some(perm => permissions[perm] === 'denied');

  if (allGranted) {
    return (
      <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
        <CheckCircle className="h-5 w-5 text-green-600" />
        <span className="text-green-800 text-sm font-medium">
          Camera and Microphone access granted
        </span>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <AlertCircle className="h-6 w-6 text-amber-600" />
        <h3 className="text-lg font-semibold text-gray-900">Camera & Microphone Access Required</h3>
      </div>

      <div className="space-y-3 mb-4">
        {requiredPermissions.includes('camera') && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Camera</span>
            </div>
            <div className="flex items-center gap-2">
              {permissions.camera === 'granted' ? (
                <>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-green-600 text-sm">Granted</span>
                </>
              ) : permissions.camera === 'denied' ? (
                <>
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-red-600 text-sm">Denied</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <span className="text-amber-600 text-sm">Needed</span>
                </>
              )}
            </div>
          </div>
        )}

        {requiredPermissions.includes('microphone') && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Mic className="h-5 w-5 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Microphone</span>
            </div>
            <div className="flex items-center gap-2">
              {permissions.microphone === 'granted' ? (
                <>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-green-600 text-sm">Granted</span>
                </>
              ) : permissions.microphone === 'denied' ? (
                <>
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-red-600 text-sm">Denied</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <span className="text-amber-600 text-sm">Needed</span>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <div className="space-y-3">
        {!someDenied && (
          <button
            onClick={requestPermissions}
            disabled={isChecking}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            {isChecking ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Requesting Access...
              </>
            ) : (
              <>
                <Camera className="h-4 w-4" />
                Grant Camera & Microphone Access
              </>
            )}
          </button>
        )}

        <button
          onClick={checkPermissions}
          disabled={isChecking}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 rounded-lg transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${isChecking ? 'animate-spin' : ''}`} />
          Check Permissions
        </button>
      </div>

      {someDenied && (
        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-amber-700 text-sm">
            <strong>Permission Denied:</strong> Please enable camera/microphone access in your browser settings:
          </p>
          <ul className="mt-2 text-amber-600 text-xs space-y-1 list-disc list-inside">
            <li>Click the lock icon in the address bar</li>
            <li>Enable Camera and Microphone permissions</li>
            <li>Refresh the page</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default PermissionRequest;
