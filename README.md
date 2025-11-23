# WebRTC Video Conferencing App

A Google Meet-like video conferencing application built with React and Express.js using WebRTC technology.

## Features

- 🎥 Real-time video and audio communication
- 💬 In-meeting text chat
- 🎤 Mute/unmute audio
- 📹 Toggle video on/off
- 👥 Multiple participants support
- 📱 Responsive video grid layout
- 🔒 Room-based meetings with unique IDs

## Tech Stack

### Frontend
- React 18
- React Router
- Socket.IO Client
- WebRTC API
- CSS3

### Backend
- Express.js
- Socket.IO
- Node.js

## Project Structure

```
webRTC/
├── client/              # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Home.js
│   │   │   ├── Room.js
│   │   │   ├── VideoGrid.js
│   │   │   ├── Controls.js
│   │   │   └── Chat.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── server/              # Express backend
    ├── server.js
    └── package.json
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

The server will run on `http://localhost:5000`

For development with auto-reload:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the React app:
```bash
npm start
```

The app will run on `http://localhost:3000`

## Usage

1. **Start both servers**: Make sure both the backend (port 5000) and frontend (port 3000) are running.

2. **Create or join a room**:
   - Open `http://localhost:3000` in your browser
   - Enter your name
   - Either enter an existing room ID or click "Generate Room ID"
   - Click "Join Room"

3. **Invite others**: Share the room ID with others to join the same meeting

4. **Controls**:
   - 🎤 Click to mute/unmute microphone
   - 📹 Click to turn camera on/off
   - 💬 Click to open/close chat
   - 📞 Click to leave the meeting

## How It Works

### WebRTC Signaling
The app uses Socket.IO for WebRTC signaling:
1. Users connect to a room via Socket.IO
2. When a new user joins, they exchange WebRTC offers and answers with existing participants
3. ICE candidates are exchanged to establish peer-to-peer connections
4. Media streams are transmitted directly between peers

### Key Components

- **Home**: Landing page for creating/joining rooms
- **Room**: Main meeting room with video grid and controls
- **VideoGrid**: Displays local and remote video streams in a responsive grid
- **Controls**: Bottom control bar for media and meeting controls
- **Chat**: Side panel for text messaging

## Configuration

### Changing Server Port
Edit `server/server.js`:
```javascript
const PORT = process.env.PORT || 5000;
```

### Changing Socket.IO URL
Edit `client/src/components/Room.js`:
```javascript
socketRef.current = io('http://localhost:5000');
```

### STUN/TURN Servers
The app uses Google's public STUN servers. To add TURN servers for better connectivity, edit `client/src/components/Room.js`:
```javascript
const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { 
      urls: 'turn:your-turn-server.com',
      username: 'username',
      credential: 'password'
    }
  ]
};
```

## Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

Note: WebRTC requires HTTPS in production. Use `localhost` for development.

## Production Deployment

### Backend
1. Set environment variables
2. Use a process manager like PM2
3. Set up HTTPS with SSL certificates
4. Configure CORS for your production domain

### Frontend
1. Update Socket.IO URL to your backend URL
2. Build the production bundle: `npm run build`
3. Deploy to a static hosting service (Netlify, Vercel, etc.)
4. Ensure HTTPS is enabled

## Limitations

- Peer-to-peer connections may not work behind strict firewalls without TURN servers
- Large meetings (>6 participants) may require a different architecture (SFU/MCU)
- No recording or screen sharing features (can be added)

## Future Enhancements

- [ ] Screen sharing
- [ ] Recording functionality
- [ ] Virtual backgrounds
- [ ] Waiting room
- [ ] Meeting passwords
- [ ] Participant management (kick/mute)
- [ ] Breakout rooms
- [ ] Reactions and hand raise

## License

MIT

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.
