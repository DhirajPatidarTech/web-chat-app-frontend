import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import Peer from "simple-peer";

export default function useWebRTC(roomId) {
  console.log(roomId, "room id");

  const [peers, setPeers] = useState([]);
  const [localStream, setLocalStream] = useState(null);
  const peersRef = useRef([]);
  const userVideo = useRef();
  const socketRef = useRef(null);

  useEffect(() => {
    let myUserId = localStorage.getItem("userId");
    if (!myUserId) {
      myUserId = Math.random().toString(36).substring(2, 10);
      localStorage.setItem("userId", myUserId);
    }

    // const socket = io("http://192.168.168.99:5000", { transports: ["websocket"] });
     const socket = io(process.env.REACT_APP_BACKENDHOST, { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect", () => console.log("Socket connected:", socket.id));
    socket.on("connect_error", (err) => console.error("Socket connection error:", err));

    navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((stream) => {
      setLocalStream(stream);
      if (userVideo.current) userVideo.current.srcObject = stream;

      socket.emit("set-user-id", myUserId);
      socket.emit("join-room", { roomId, userId: myUserId });

      socket.on("all-users", (users) => {
        const peersArr = [];
        users.forEach((userId) => {
          const peer = createPeer(userId, myUserId, stream, socket);
          peersRef.current.push({ peerID: userId, peer });
          peersArr.push({ peerID: userId, peer });
        });
        setPeers(peersArr);
      });

      socket.on("user-joined", (userId) => {
        const peer = addPeer(userId, myUserId, stream, socket);
        peersRef.current.push({ peerID: userId, peer });
        setPeers((prev) => [...prev, { peerID: userId, peer }]);
      });

      socket.on("signal", ({ from, signal }) => {
        const peerObj = peersRef.current.find((p) => p.peerID === from);
        if (peerObj && !peerObj.peer.destroyed) peerObj.peer.signal(signal);
      });

      socket.on("user-left", (userId) => {
        const peerObj = peersRef.current.find((p) => p.peerID === userId);
        if (peerObj) peerObj.peer.destroy();
        peersRef.current = peersRef.current.filter((p) => p.peerID !== userId);
        setPeers((prev) => prev.filter((p) => p.peerID !== userId));
      });
    });

    return () => {
      leaveCall();
    };
  }, [roomId]);

  function createPeer(userToSignal, myUserId, stream, socket) {
    const peer = new Peer({
      initiator: true,
      trickle: false,
      stream,
      config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },
    });

    peer.on("signal", (signal) => socket.emit("signal", { to: userToSignal, from: myUserId, signal }));
    return peer;
  }

  function addPeer(incomingUserId, myUserId, stream, socket) {
    const peer = new Peer({
      initiator: false,
      trickle: false,
      stream,
      config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },
    });

    peer.on("signal", (signal) => socket.emit("signal", { to: incomingUserId, from: myUserId, signal }));
    return peer;
  }

  const leaveCall = () => {
    if (localStream) localStream.getTracks().forEach((track) => track.stop());

    peersRef.current.forEach(({ peer }) => peer.destroy());
    peersRef.current = [];
    setPeers([]);

    if (socketRef.current) {
      socketRef.current.emit("user-left", localStorage.getItem("userId"));
      socketRef.current.disconnect();
    }
  };

  return { peers, localStream, userVideo, leaveCall };
}
