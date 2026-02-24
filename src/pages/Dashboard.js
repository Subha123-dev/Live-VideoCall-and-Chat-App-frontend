import { useEffect, useState, useContext } from "react";
import API from "../api";
import { AuthContext } from "../context/AuthContext";
import { io } from "socket.io-client";
import Chat from "./Chat";

const socket = io("https://live-videocall-and-chat-app-backend.onrender.com");

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [incomingCall, setIncomingCall] = useState(null);

  useEffect(() => {
  if (!user) return;

  const userId = user._id || user.id;

  console.log("USER OBJECT:", user);
  console.log("FINAL USER ID:", userId);

  if (!userId) {
    console.log("❌ No userId found!");
    return;
  }

  if (socket.connected) {
    socket.emit("register-user", userId);
    console.log("Register sent immediately:", userId);
  } else {
    socket.on("connect", () => {
      socket.emit("register-user", userId);
      console.log("Register sent after connect:", userId);
    });
  }

  API.get("/api/users").then((res) => {
    const filtered = res.data.filter(
      (u) => u._id !== userId
    );
    setUsers(filtered);
  });

  socket.on("incoming-call", (data) => {
    setIncomingCall(data);
  });

  socket.on("call-rejected", () => {
    alert("Call Rejected");
  });

  return () => {
    socket.off("incoming-call");
    socket.off("call-rejected");
  };
}, [user]);

  const acceptCall = () => {
    setSelectedUser({
      _id: incomingCall.from,
      name: incomingCall.fromName,
    });

    socket.emit("accept-call", {
      to: incomingCall.from,
      channelName: incomingCall.channelName,
    });

    setIncomingCall(null);
  };

  const rejectCall = () => {
    socket.emit("reject-call", {
      to: incomingCall.from,
    });

    setIncomingCall(null);
  };

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      
      {/* LEFT USER LIST */}
      <div style={{ width: "30%", borderRight: "1px solid gray", padding: 20 }}>
        <h2>Users</h2>

        {users.map((u) => (
          <div
            key={u._id}
            style={{
              border: "1px solid #ccc",
              padding: 15,
              marginBottom: 10,
              borderRadius: 10,
              cursor: "pointer",
              background: "#f9f9f9",
            }}
            onClick={() => setSelectedUser(u)}
          >
            <strong>{u.name}</strong>
          </div>
        ))}
      </div>

      {/* RIGHT CHAT PANEL */}
      <div style={{ width: "70%", padding: 20 }}>
        {selectedUser ? (
          <Chat socket={socket} user={selectedUser} />
        ) : (
          <h3>Select a user to start chatting</h3>
        )}
      </div>

      {/* INCOMING CALL POPUP */}
      {incomingCall && (
        <div
          style={{
            position: "fixed",
            bottom: 30,
            right: 30,
            background: "white",
            padding: 20,
            border: "1px solid black",
            borderRadius: 10,
            boxShadow: "0 0 10px rgba(0,0,0,0.3)",
          }}
        >
          <h4>{incomingCall.fromName} is calling...</h4>
          <button onClick={acceptCall}>Accept</button>
          <button onClick={rejectCall} style={{ marginLeft: 10 }}>
            Reject
          </button>
        </div>
      )}
    </div>
  );
}