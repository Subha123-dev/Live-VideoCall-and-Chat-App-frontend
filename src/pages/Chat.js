import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import Meeting from "./Meeting";

export default function Chat({ user, socket }) {
  const { user: currentUser } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [inCall, setInCall] = useState(false);
  const [channelName, setChannelName] = useState("");

  useEffect(() => {
    socket.on("receive-message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("call-accepted", ({ channelName }) => {
      setChannelName(channelName);
      setInCall(true);
    });

    return () => {
      socket.off("receive-message");
      socket.off("call-accepted");
    };
  }, [socket]);

  const sendMessage = () => {
    if (!text) return;

    socket.emit("send-message", {
      to: user._id,
      from: currentUser.id, // ✅ FIXED
      message: text,
    });

    setMessages((prev) => [
      ...prev,
      { message: text, from: currentUser.id },
    ]);

    setText("");
  };

  const startCall = () => {
    const channel = [currentUser.id, user._id]
      .sort()
      .join("_");

    socket.emit("call-user", {
      to: user._id,
      from: currentUser.id, // ✅ FIXED
      fromName: currentUser.name,
      channelName: channel,
    });
  };

  if (inCall) {
    return <Meeting channelName={channelName} />;
  }

  return (
    <div>
      <h3>Chat with {user.name}</h3>

      <div style={{ height: 300, overflowY: "auto", border: "1px solid gray", padding: 10 }}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              textAlign:
                m.from === currentUser.id
                  ? "right"
                  : "left",
            }}
          >
            <p>{m.message}</p>
          </div>
        ))}
      </div>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type message..."
      />

      <button onClick={sendMessage}>Send</button>

      <button
        onClick={startCall}
        style={{ marginLeft: 10 }}
      >
        Video Call
      </button>
    </div>
  );
}