import { useNavigate } from "react-router-dom";
import "../index.css";

export default function Home() {
  const navigate = useNavigate();
  const createMeeting = async () => {
    try {

      const res = await fetch(`${process.env.REACT_APP_BACKENDHOST}/api/meeting/create-meeting`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to create meeting");

      const data = await res.json();

      navigate(`/room/${data.meetingId}`);
    } catch (err) {
      console.error(err);
      alert("Something went wrong while creating the meeting.");
    }
  };

 

  return (
    <div className="container">
      <div className="card">
        <h2>Welcome</h2>
        <button onClick={createMeeting}>Create New Meeting</button>
      </div>
    </div>
  );
}
