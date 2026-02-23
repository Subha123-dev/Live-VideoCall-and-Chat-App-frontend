import { useNavigate } from "react-router-dom";

export default function IncomingCallPopup({ data, socket }) {
  const navigate = useNavigate();

  const acceptCall = () => {
    socket.emit("accept-call", {
      to: data.from,
      channelName: data.channelName
    });
    navigate(`/call/${data.channelName}`);
  };

  const rejectCall = () => {
    socket.emit("reject-call", { to: data.from });
  };

  return (
    <div style={{ position: "fixed", top: 50, right: 50, background: "white", padding: 20 }}>
      <h4>Incoming Call</h4>
      <button onClick={acceptCall}>Accept</button>
      <button onClick={rejectCall}>Reject</button>
    </div>
  );
}