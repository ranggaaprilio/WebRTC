import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

function Home() {
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');
  const navigate = useNavigate();

  const generateRoomId = () => {
    const id = Math.random().toString(36).substring(2, 10);
    setRoomId(id);
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    if (roomId.trim() && userName.trim()) {
      navigate(`/room/${roomId}?name=${encodeURIComponent(userName)}`);
    }
  };

  return (
    <div className="home-container">
      <div className="home-content">
        <h1>WebRTC Meet</h1>
        <p className="subtitle">Premium video conferencing for everyone</p>
        
        <form onSubmit={handleJoinRoom} className="join-form">
          <input
            type="text"
            placeholder="Enter your name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="input-field"
            required
          />
          
          <input
            type="text"
            placeholder="Enter room ID"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="input-field"
            required
          />
          
          <div className="button-group">
            <button type="button" onClick={generateRoomId} className="btn btn-secondary">
              Generate Room ID
            </button>
            <button type="submit" className="btn btn-primary">
              Join Room
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Home;
