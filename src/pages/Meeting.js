import { useEffect, useRef, useState } from "react";
import AgoraRTC from "agora-rtc-sdk-ng";

const APP_ID = process.env.REACT_APP_AGORA_APP_ID;

export default function Meeting({ channelName }) {
  const localRef = useRef(null);
  const remoteRef = useRef(null);
  const clientRef = useRef(null);
  const localTracksRef = useRef([]);
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    const client = AgoraRTC.createClient({
      mode: "rtc",
      codec: "vp8",
    });

    clientRef.current = client;

    const uid = Math.floor(Math.random() * 100000);

    const init = async () => {
      try {
        // ✅ REGISTER EVENTS BEFORE JOIN
        client.on("user-published", async (user, mediaType) => {
          await client.subscribe(user, mediaType);

          if (mediaType === "video") {
            user.videoTrack.play(remoteRef.current);
          }

          if (mediaType === "audio") {
            user.audioTrack.play(); // 🔊 play remote audio
          }
        });

        client.on("user-unpublished", () => {
          if (remoteRef.current) {
            remoteRef.current.innerHTML = "";
          }
        });

        // 🔥 Get token from backend
        const response = await fetch(
          "https://live-videocall-and-chat-app-backend.onrender.com",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ channelName, uid }),
          }
        );

        const data = await response.json();

        // 🔥 Join channel
        await client.join(APP_ID, channelName, data.token, uid);

        // 🔥 Create mic + camera
        try {
          const tracks =
            await AgoraRTC.createMicrophoneAndCameraTracks();

          const [, cameraTrack] = tracks;

          localTracksRef.current = tracks;

          // ✅ Play ONLY camera locally
          cameraTrack.play(localRef.current);

          // ❌ DO NOT play mic locally (prevents echo)

          // ✅ Publish both mic + camera
          await client.publish(tracks);

          console.log("Mic & Camera published");

        } catch (err) {
          console.log("Camera or Mic unavailable — joined as viewer");
        }

        setJoined(true);

      } catch (err) {
        console.error("Agora Error:", err);
      }
    };

    init();

    return () => {
      handleLeave();
    };

  }, [channelName]);

  // ✅ Leave Call
  const handleLeave = async () => {
    if (!clientRef.current) return;

    localTracksRef.current.forEach((track) => {
      track.stop();
      track.close();
    });

    localTracksRef.current = [];

    await clientRef.current.leave();

    if (localRef.current) localRef.current.innerHTML = "";
    if (remoteRef.current) remoteRef.current.innerHTML = "";

    setJoined(false);

    console.log("Call ended");
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Video Call</h2>

      <div
        ref={localRef}
        style={{
          width: "300px",
          height: "200px",
          background: "black",
          margin: "auto",
        }}
      />

      <div
        ref={remoteRef}
        style={{
          width: "300px",
          height: "200px",
          background: "black",
          margin: "20px auto",
        }}
      />

      {joined && (
        <button
          onClick={handleLeave}
          style={{
            padding: "10px 20px",
            background: "red",
            color: "white",
            border: "none",
            cursor: "pointer",
            borderRadius: "5px",
          }}
        >
          End Call
        </button>
      )}
    </div>
  );
}