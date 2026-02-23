import { useState, useContext } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({});
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

const handleSubmit = async () => {
  const res = await API.post("/login", form);
  console.log("LOGIN RESPONSE:", res.data);  // 👈 ADD THIS
  login(res.data);
  navigate("/dashboard");
};

  return (
    <div>
      <h2>Login</h2>
      <input placeholder="Email"
        onChange={(e) => setForm({...form, email: e.target.value})}/>
      <input type="password" placeholder="Password"
        onChange={(e) => setForm({...form, password: e.target.value})}/>
      <button onClick={handleSubmit}>Login</button>
    </div>
  );
}