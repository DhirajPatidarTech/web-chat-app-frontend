export default function LocalVideo({ userVideo }) {
  return (
    <video
      ref={userVideo}
      autoPlay
      playsInline
      muted
      style={{ width: "750px", borderRadius: "12px" }}
    />
  );
}
