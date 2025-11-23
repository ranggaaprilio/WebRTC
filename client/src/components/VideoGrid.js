import React from 'react';
import './VideoGrid.css';

function VideoGrid({ 
  localStream, 
  localVideoRef, 
  remoteStreams, 
  participants, 
  userName,
  isVideoEnabled,
  isAudioEnabled 
}) {
  const totalVideos = Object.keys(remoteStreams).length + 1;
  const gridClass = totalVideos <= 1 ? 'grid-1' : 
                    totalVideos <= 2 ? 'grid-2' : 
                    totalVideos <= 4 ? 'grid-4' : 
                    totalVideos <= 6 ? 'grid-6' : 'grid-9';

  return (
    <div className={`video-grid ${gridClass}`}>
      {/* Local video */}
      <div className="video-container">
        <video
          ref={localVideoRef}
          autoPlay
          muted
          playsInline
          className="video-element"
        />
        {!isVideoEnabled && (
          <div className="video-off-overlay">
            <div className="avatar">{userName.charAt(0).toUpperCase()}</div>
          </div>
        )}
        <div className="video-label">
          <span className="name">{userName} (You)</span>
          {!isAudioEnabled && <span className="muted-icon">🔇</span>}
        </div>
      </div>

      {/* Remote videos */}
      {Object.entries(remoteStreams).map(([userId, stream]) => {
        const participant = participants[userId] || {};
        return (
          <div key={userId} className="video-container">
            <video
              autoPlay
              playsInline
              className="video-element"
              ref={(video) => {
                if (video && stream) {
                  video.srcObject = stream;
                }
              }}
            />
            {!participant.video && (
              <div className="video-off-overlay">
                <div className="avatar">
                  {(participant.userName || 'U').charAt(0).toUpperCase()}
                </div>
              </div>
            )}
            <div className="video-label">
              <span className="name">{participant.userName || 'Unknown'}</span>
              {!participant.audio && <span className="muted-icon">🔇</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default VideoGrid;
