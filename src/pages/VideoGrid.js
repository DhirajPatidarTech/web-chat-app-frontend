import { useRef, useEffect } from "react";

export default function VideoGrid({ peers }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fit, minmax(250px, 1fr))`,
        gap: "0.5rem",
        marginTop: "1rem",
      }}
    >
      {peers.map((peerObj) => (
        <RemoteVideo key={peerObj.peerID} peer={peerObj.peer} />
      ))}
    </div>
  );
}

function RemoteVideo({ peer }) {
  const ref = useRef();
  useEffect(() => {
    peer.on("stream", (stream) => {
      if (ref.current) ref.current.srcObject = stream;
    });
  }, [peer]);

  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      style={{
        width: "100%",
        height: "auto",
        borderRadius: "12px",
        background: "black",
      }}
    />
  );
}