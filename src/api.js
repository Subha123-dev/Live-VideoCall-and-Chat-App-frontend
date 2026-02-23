import axios from "axios";

const API = axios.create({
  baseURL: "https://live-videocall-and-chat-app-backend.onrender.com",
});

export default API;