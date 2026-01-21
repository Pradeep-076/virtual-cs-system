class WebRTCManager {
  constructor() {
    this.localStream = null;
    this.remoteStreams = new Map(); // Store remote user streams
    this.peerConnections = new Map(); // Store peer connections
    this.socket = null;
    this.userId = null;
    this.roomId = null;
    this.isTeacher = false;
    
    // WebRTC configuration
    this.configuration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:stun3.l.google.com:19302' },
        { urls: 'stun:stun4.l.google.com:19302' }
      ]
    };
  }

  async initialize(socket, userId, roomId, isTeacher = false) {
    this.socket = socket;
    this.userId = userId;
    this.roomId = roomId;
    this.isTeacher = isTeacher;

    // Set up socket event listeners
    this.setupSocketListeners();
  }

  setupSocketListeners() {
    if (!this.socket) return;

    // Handle incoming WebRTC signals
    this.socket.on('webrtc-offer', async (data) => {
      await this.handleOffer(data);
    });

    this.socket.on('webrtc-answer', async (data) => {
      await this.handleAnswer(data);
    });

    this.socket.on('webrtc-ice-candidate', async (data) => {
      await this.handleIceCandidate(data);
    });

    this.socket.on('user-joined', async (data) => {
      console.log('User joined:', data.userId);
      if (this.isTeacher) {
        // Teacher creates peer connection for new student
        await this.createPeerConnection(data.userId);
        await this.createOffer(data.userId);
      }
    });

    this.socket.on('user-left', (data) => {
      console.log('User left:', data.userId);
      this.removePeerConnection(data.userId);
    });
  }

  async startLocalStream(constraints = { video: true, audio: true }) {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
      return this.localStream;
    } catch (error) {
      console.error('Error getting local stream:', error);
      throw error;
    }
  }

  stopLocalStream() {
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }
  }

  async createPeerConnection(remoteUserId) {
    try {
      const peerConnection = new RTCPeerConnection(this.configuration);
      
      // Add local stream to peer connection
      if (this.localStream) {
        this.localStream.getTracks().forEach(track => {
          peerConnection.addTrack(track, this.localStream);
        });
      }

      // Handle ICE candidates
      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          this.socket.emit('webrtc-ice-candidate', {
            candidate: event.candidate,
            to: remoteUserId,
            from: this.userId,
            roomId: this.roomId
          });
        }
      };

      // Handle remote stream
      peerConnection.ontrack = (event) => {
        console.log('Received remote stream from:', remoteUserId);
        this.remoteStreams.set(remoteUserId, event.streams[0]);
        
        // Emit event to update UI
        this.onRemoteStreamAdded?.(remoteUserId, event.streams[0]);
      };

      // Handle connection state changes
      peerConnection.onconnectionstatechange = () => {
        console.log('Connection state with', remoteUserId, ':', peerConnection.connectionState);
        
        if (peerConnection.connectionState === 'disconnected' || 
            peerConnection.connectionState === 'failed' || 
            peerConnection.connectionState === 'closed') {
          this.removePeerConnection(remoteUserId);
        }
      };

      this.peerConnections.set(remoteUserId, peerConnection);
      return peerConnection;
    } catch (error) {
      console.error('Error creating peer connection:', error);
      throw error;
    }
  }

  async createOffer(remoteUserId) {
    try {
      const peerConnection = this.peerConnections.get(remoteUserId);
      if (!peerConnection) {
        throw new Error('Peer connection not found');
      }

      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      this.socket.emit('webrtc-offer', {
        offer: offer,
        to: remoteUserId,
        from: this.userId,
        roomId: this.roomId
      });
    } catch (error) {
      console.error('Error creating offer:', error);
    }
  }

  async handleOffer(data) {
    try {
      let peerConnection = this.peerConnections.get(data.from);
      
      if (!peerConnection) {
        peerConnection = await this.createPeerConnection(data.from);
      }

      await peerConnection.setRemoteDescription(new RTCSessionDescription(data.offer));
      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);

      this.socket.emit('webrtc-answer', {
        answer: answer,
        to: data.from,
        from: this.userId,
        roomId: this.roomId
      });
    } catch (error) {
      console.error('Error handling offer:', error);
    }
  }

  async handleAnswer(data) {
    try {
      const peerConnection = this.peerConnections.get(data.from);
      if (!peerConnection) {
        console.error('Peer connection not found for answer');
        return;
      }

      await peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
    } catch (error) {
      console.error('Error handling answer:', error);
    }
  }

  async handleIceCandidate(data) {
    try {
      const peerConnection = this.peerConnections.get(data.from);
      if (!peerConnection) {
        console.error('Peer connection not found for ICE candidate');
        return;
      }

      await peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
    } catch (error) {
      console.error('Error handling ICE candidate:', error);
    }
  }

  removePeerConnection(remoteUserId) {
    const peerConnection = this.peerConnections.get(remoteUserId);
    if (peerConnection) {
      peerConnection.close();
      this.peerConnections.delete(remoteUserId);
      this.remoteStreams.delete(remoteUserId);
      
      // Emit event to update UI
      this.onRemoteStreamRemoved?.(remoteUserId);
    }
  }

  getRemoteStream(userId) {
    return this.remoteStreams.get(userId);
  }

  getAllRemoteStreams() {
    return Array.from(this.remoteStreams.entries());
  }

  toggleVideo(enabled) {
    if (this.localStream) {
      const videoTrack = this.localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = enabled;
      }
    }
  }

  toggleAudio(enabled) {
    if (this.localStream) {
      const audioTrack = this.localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = enabled;
      }
    }
  }

  replaceVideoTrack(newVideoTrack) {
    // Replace video track in all peer connections
    this.peerConnections.forEach((peerConnection, userId) => {
      const sender = peerConnection.getSenders().find(s => 
        s.track && s.track.kind === 'video'
      );
      
      if (sender) {
        sender.replaceTrack(newVideoTrack).catch(error => {
          console.error('Error replacing video track for user', userId, ':', error);
        });
      }
    });

    // Update local stream
    if (this.localStream) {
      const oldVideoTrack = this.localStream.getVideoTracks()[0];
      if (oldVideoTrack) {
        this.localStream.removeTrack(oldVideoTrack);
        oldVideoTrack.stop();
      }
      this.localStream.addTrack(newVideoTrack);
    }
  }

  // Event callbacks (to be set by components)
  onRemoteStreamAdded = null;
  onRemoteStreamRemoved = null;

  // Cleanup
  cleanup() {
    // Stop local stream
    this.stopLocalStream();

    // Close all peer connections
    this.peerConnections.forEach((peerConnection, userId) => {
      peerConnection.close();
    });
    this.peerConnections.clear();
    this.remoteStreams.clear();

    // Remove socket listeners
    if (this.socket) {
      this.socket.off('webrtc-offer');
      this.socket.off('webrtc-answer');
      this.socket.off('webrtc-ice-candidate');
      this.socket.off('user-joined');
      this.socket.off('user-left');
    }
  }
}

// Create singleton instance
const webrtcManager = new WebRTCManager();

export default webrtcManager;
