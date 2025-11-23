import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import io from 'socket.io-client';
import './Room.css';
import VideoGrid from './VideoGrid';
import Controls from './Controls';
import Chat from './Chat';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};

function Room() {
  const { roomId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const userName = searchParams.get('name') || 'Anonymous';

  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({});
  const [participants, setParticipants] = useState({});
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([]);

  const socketRef = useRef(null);
  const peerConnectionsRef = useRef({});
  const localVideoRef = useRef(null);

  useEffect(() => {
    initializeMedia();
    initializeSocket();

    return () => {
      cleanup();
    };
  }, []);

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true
      });
      
      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing media devices:', error);
      alert('Could not access camera/microphone. Please check permissions.');
    }
  };

  const initializeSocket = () => {
    socketRef.current = io('http://localhost:5000');

    socketRef.current.on('connect', () => {
      console.log('Connected to server');
      socketRef.current.emit('join-room', { roomId, userName });
    });

    socketRef.current.on('existing-participants', (existingParticipants) => {
      console.log('Existing participants:', existingParticipants);
      
      existingParticipants.forEach(participant => {
        setParticipants(prev => ({
          ...prev,
          [participant.id]: participant
        }));
        createPeerConnection(participant.id, true);
      });
    });

    socketRef.current.on('user-joined', ({ userId, userName: newUserName }) => {
      console.log('User joined:', userId);
      setParticipants(prev => ({
        ...prev,
        [userId]: { id: userId, userName: newUserName, audio: true, video: true }
      }));
      createPeerConnection(userId, false);
    });

    socketRef.current.on('offer', async ({ offer, from }) => {
      console.log('Received offer from:', from);
      const peerConnection = peerConnectionsRef.current[from];
      
      if (peerConnection) {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        
        socketRef.current.emit('answer', {
          answer,
          to: from,
          from: socketRef.current.id
        });
      }
    });

    socketRef.current.on('answer', async ({ answer, from }) => {
      console.log('Received answer from:', from);
      const peerConnection = peerConnectionsRef.current[from];
      
      if (peerConnection) {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
      }
    });

    socketRef.current.on('ice-candidate', async ({ candidate, from }) => {
      const peerConnection = peerConnectionsRef.current[from];
      
      if (peerConnection && candidate) {
        await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
      }
    });

    socketRef.current.on('user-left', (userId) => {
      console.log('User left:', userId);
      
      if (peerConnectionsRef.current[userId]) {
        peerConnectionsRef.current[userId].close();
        delete peerConnectionsRef.current[userId];
      }
      
      setRemoteStreams(prev => {
        const updated = { ...prev };
        delete updated[userId];
        return updated;
      });
      
      setParticipants(prev => {
        const updated = { ...prev };
        delete updated[userId];
        return updated;
      });
    });

    socketRef.current.on('user-media-toggled', ({ userId, type, enabled }) => {
      setParticipants(prev => ({
        ...prev,
        [userId]: {
          ...prev[userId],
          [type]: enabled
        }
      }));
    });

    socketRef.current.on('chat-message', (message) => {
      setMessages(prev => [...prev, message]);
    });
  };

  const createPeerConnection = async (userId, isInitiator) => {
    try {
      const peerConnection = new RTCPeerConnection(ICE_SERVERS);
      peerConnectionsRef.current[userId] = peerConnection;

      // Add local stream tracks
      if (localStream) {
        localStream.getTracks().forEach(track => {
          peerConnection.addTrack(track, localStream);
        });
      }

      // Handle incoming tracks
      peerConnection.ontrack = (event) => {
        console.log('Received track from:', userId);
        setRemoteStreams(prev => ({
          ...prev,
          [userId]: event.streams[0]
        }));
      };

      // Handle ICE candidates
      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          socketRef.current.emit('ice-candidate', {
            candidate: event.candidate,
            to: userId,
            from: socketRef.current.id
          });
        }
      };

      // Create and send offer if initiator
      if (isInitiator) {
        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);
        
        socketRef.current.emit('offer', {
          offer,
          to: userId,
          from: socketRef.current.id
        });
      }
    } catch (error) {
      console.error('Error creating peer connection:', error);
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      audioTrack.enabled = !audioTrack.enabled;
      setIsAudioEnabled(audioTrack.enabled);
      
      socketRef.current.emit('toggle-media', {
        roomId,
        type: 'audio',
        enabled: audioTrack.enabled
      });
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      videoTrack.enabled = !videoTrack.enabled;
      setIsVideoEnabled(videoTrack.enabled);
      
      socketRef.current.emit('toggle-media', {
        roomId,
        type: 'video',
        enabled: videoTrack.enabled
      });
    }
  };

  const sendMessage = (message) => {
    socketRef.current.emit('chat-message', {
      roomId,
      message,
      userName
    });
  };

  const leaveRoom = () => {
    socketRef.current.emit('leave-room', roomId);
    cleanup();
    navigate('/');
  };

  const cleanup = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }

    Object.values(peerConnectionsRef.current).forEach(pc => pc.close());
    
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
  };

  return (
    <div className="room-container">
      <div className="room-header">
        <h2>Room: {roomId}</h2>
        <div className="participant-count">
          {Object.keys(participants).length + 1} participant(s)
        </div>
      </div>

      <div className="room-content">
        <div className="video-section">
          <VideoGrid
            localStream={localStream}
            localVideoRef={localVideoRef}
            remoteStreams={remoteStreams}
            participants={participants}
            userName={userName}
            isVideoEnabled={isVideoEnabled}
            isAudioEnabled={isAudioEnabled}
          />
        </div>

        {showChat && (
          <Chat
            messages={messages}
            onSendMessage={sendMessage}
            onClose={() => setShowChat(false)}
            userName={userName}
          />
        )}
      </div>

      <Controls
        isAudioEnabled={isAudioEnabled}
        isVideoEnabled={isVideoEnabled}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onToggleChat={() => setShowChat(!showChat)}
        onLeaveRoom={leaveRoom}
        showChat={showChat}
      />
    </div>
  );
}

export default Room;
