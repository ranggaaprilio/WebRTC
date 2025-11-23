import React from 'react';
import './Controls.css';

function Controls({ 
  isAudioEnabled, 
  isVideoEnabled, 
  onToggleAudio, 
  onToggleVideo, 
  onToggleChat, 
  onLeaveRoom,
  showChat 
}) {
  return (
    <div className="controls-container">
      <div className="controls-wrapper">
        <button 
          className={`control-btn ${!isAudioEnabled ? 'active' : ''}`}
          onClick={onToggleAudio}
          title={isAudioEnabled ? 'Mute' : 'Unmute'}
        >
          {isAudioEnabled ? '🎤' : '🔇'}
        </button>

        <button 
          className={`control-btn ${!isVideoEnabled ? 'active' : ''}`}
          onClick={onToggleVideo}
          title={isVideoEnabled ? 'Turn off camera' : 'Turn on camera'}
        >
          {isVideoEnabled ? '📹' : '📷'}
        </button>

        <button 
          className={`control-btn ${showChat ? 'active' : ''}`}
          onClick={onToggleChat}
          title="Toggle chat"
        >
          💬
        </button>

        <button 
          className="control-btn leave-btn"
          onClick={onLeaveRoom}
          title="Leave meeting"
        >
          📞
        </button>
      </div>
    </div>
  );
}

export default Controls;
