class CameraManager {
  constructor() {
    this.stream = null;
    this.activeStreams = new Map(); // Track multiple streams
  }

  async startCamera(constraints = { video: true, audio: true }) {
    try {
      // Stop any existing streams first
      await this.stopAllStreams();
      
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      this.stream = mediaStream;
      
      // Store stream with timestamp for tracking
      const streamId = Date.now().toString();
      this.activeStreams.set(streamId, {
        stream: mediaStream,
        constraints,
        timestamp: new Date()
      });
      
      console.log('Camera started successfully');
      return mediaStream;
    } catch (error) {
      console.error('Error starting camera:', error);
      throw error;
    }
  }

  async stopCurrentStream() {
    if (this.stream) {
      try {
        const tracks = this.stream.getTracks();
        tracks.forEach(track => {
          track.stop();
          console.log(`Stopped ${track.kind} track`);
        });
        
        // Clear video element references
        this.stream.getVideoTracks().forEach(track => {
          track.onended = null;
        });
        
        this.stream = null;
        console.log('Current stream stopped');
      } catch (error) {
        console.error('Error stopping stream:', error);
      }
    }
  }

  async stopAllStreams() {
    try {
      // Stop current stream
      await this.stopCurrentStream();
      
      // Stop all tracked streams
      for (const [streamId, streamData] of this.activeStreams) {
        try {
          const tracks = streamData.stream.getTracks();
          tracks.forEach(track => {
            track.stop();
            console.log(`Stopped ${track.kind} track for stream ${streamId}`);
          });
        } catch (error) {
          console.error(`Error stopping stream ${streamId}:`, error);
        }
      }
      
      // Clear all streams
      this.activeStreams.clear();
      
      // Clear any video element references
      const videos = document.querySelectorAll('video');
      videos.forEach(video => {
        if (video.srcObject) {
          const tracks = video.srcObject.getTracks();
          tracks.forEach(track => track.stop());
          video.srcObject = null;
        }
      });
      
      console.log('All camera streams stopped');
    } catch (error) {
      console.error('Error stopping all streams:', error);
    }
  }

  toggleVideo(stream) {
    if (stream && stream.getVideoTracks().length > 0) {
      const videoTrack = stream.getVideoTracks()[0];
      videoTrack.enabled = !videoTrack.enabled;
      return videoTrack.enabled;
    }
    return false;
  }

  toggleAudio(stream) {
    if (stream && stream.getAudioTracks().length > 0) {
      const audioTrack = stream.getAudioTracks()[0];
      audioTrack.enabled = !audioTrack.enabled;
      return audioTrack.enabled;
    }
    return false;
  }

  isStreamActive(stream) {
    if (!stream) return false;
    return stream.getTracks().some(track => track.readyState === 'live');
  }

  getStreamStatus(stream) {
    if (!stream) return { video: false, audio: false };
    
    const videoTracks = stream.getVideoTracks();
    const audioTracks = stream.getAudioTracks();
    
    return {
      video: videoTracks.length > 0 && videoTracks[0].enabled && videoTracks[0].readyState === 'live',
      audio: audioTracks.length > 0 && audioTracks[0].enabled && audioTracks[0].readyState === 'live'
    };
  }

  // Force cleanup method for emergency situations
  forceCleanup() {
    console.log('Force cleaning up all camera resources...');
    
    // Stop all streams
    this.stopAllStreams();
    
    // Clear any remaining media constraints
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      // This helps release any lingering permissions
      navigator.mediaDevices.getUserMedia({ video: false, audio: false })
        .then(stream => {
          stream.getTracks().forEach(track => track.stop());
        })
        .catch(() => {
          // Expected to fail, but helps cleanup
        });
    }
    
    console.log('Force cleanup completed');
  }
}

// Create singleton instance
const cameraManager = new CameraManager();

// Add global cleanup listeners
if (typeof window !== 'undefined') {
  // Handle page unload
  window.addEventListener('beforeunload', () => {
    cameraManager.forceCleanup();
  });
  
  // Handle page visibility changes
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // Page is hidden, consider stopping camera to save resources
      console.log('Page hidden, camera still active but can be stopped if needed');
    }
  });
  
  // Handle browser tab close
  window.addEventListener('unload', () => {
    cameraManager.forceCleanup();
  });
}

export default cameraManager;
