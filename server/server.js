const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);

// Configure CORS
app.use(cors());

const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Store rooms and participants
const rooms = new Map();

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Join room
  socket.on('join-room', ({ roomId, userName }) => {
    socket.join(roomId);
    
    // Initialize room if it doesn't exist
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Map());
    }
    
    const room = rooms.get(roomId);
    room.set(socket.id, {
      id: socket.id,
      userName: userName || 'Anonymous',
      audio: true,
      video: true
    });

    // Notify existing participants about new user
    socket.to(roomId).emit('user-joined', {
      userId: socket.id,
      userName: userName || 'Anonymous'
    });

    // Send list of existing participants to the new user
    const participants = Array.from(room.values()).filter(p => p.id !== socket.id);
    socket.emit('existing-participants', participants);

    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  // WebRTC signaling: offer
  socket.on('offer', ({ offer, to, from }) => {
    console.log('Sending offer from', from, 'to', to);
    io.to(to).emit('offer', { offer, from });
  });

  // WebRTC signaling: answer
  socket.on('answer', ({ answer, to, from }) => {
    console.log('Sending answer from', from, 'to', to);
    io.to(to).emit('answer', { answer, from });
  });

  // WebRTC signaling: ICE candidate
  socket.on('ice-candidate', ({ candidate, to, from }) => {
    io.to(to).emit('ice-candidate', { candidate, from });
  });

  // Toggle audio/video
  socket.on('toggle-media', ({ roomId, type, enabled }) => {
    const room = rooms.get(roomId);
    if (room && room.has(socket.id)) {
      const user = room.get(socket.id);
      user[type] = enabled;
      socket.to(roomId).emit('user-media-toggled', {
        userId: socket.id,
        type,
        enabled
      });
    }
  });

  // Chat message
  socket.on('chat-message', ({ roomId, message, userName }) => {
    io.to(roomId).emit('chat-message', {
      userId: socket.id,
      userName,
      message,
      timestamp: new Date().toISOString()
    });
  });

  // Leave room
  socket.on('leave-room', (roomId) => {
    handleLeaveRoom(socket, roomId);
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    
    // Remove user from all rooms
    rooms.forEach((participants, roomId) => {
      if (participants.has(socket.id)) {
        handleLeaveRoom(socket, roomId);
      }
    });
  });

  function handleLeaveRoom(socket, roomId) {
    const room = rooms.get(roomId);
    if (room) {
      room.delete(socket.id);
      
      // Clean up empty rooms
      if (room.size === 0) {
        rooms.delete(roomId);
      }
      
      // Notify other participants
      socket.to(roomId).emit('user-left', socket.id);
      socket.leave(roomId);
      
      console.log(`User ${socket.id} left room ${roomId}`);
    }
  }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
