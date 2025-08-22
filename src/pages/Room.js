import { useParams } from "react-router-dom";
import LocalVideo from "./LocalVideo";
import VideoGrid from "./VideoGrid";
import UseWebRTC from "./UseWebRTC"


import { useNavigate } from "react-router-dom";

export default function Room() {
  const navigate = useNavigate();
  const { roomId } = useParams();
  const { peers, localStream, userVideo, leaveCall } = UseWebRTC(roomId);

  const handleLeave = () => {
    leaveCall();        
    navigate("/home");
  };

  return (
    <div className="container" style={{ flexDirection: "column" }}>
      <h2>Meeting Room</h2>
      <LocalVideo userVideo={userVideo} />
      <VideoGrid peers={peers} userVideo={userVideo} />

      <button
        onClick={handleLeave}
        style={{
          marginTop: "1rem",
          padding: "0.5rem 1rem",
          backgroundColor: "red",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        Leave Call
      </button>
    </div>
  );
}

