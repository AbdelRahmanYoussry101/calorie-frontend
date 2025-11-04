import React, { useEffect,useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "./login.css";

const backendUrl = "https://calorie-backend-mern-production.up.railway.app";


export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  useEffect(()=>{
      document.title = "Login";
    }, []);
  

  async function handleLogin(e) {
    e.preventDefault();
    setErrorMessage("");

    try {
      const response = await fetch(`${backendUrl}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error || "Login failed");
        return;
      }

      // ✅ Save JWT token
      localStorage.setItem("token", data.token);
      navigate("/prof");
    } catch (err) {
      console.error("Login error:", err);
      setErrorMessage("Something went wrong. Try again later.");
    }
  }

  return (
  <motion.div
    className="login-container"
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, ease: "easeOut" }}
  >
    <motion.form
      onSubmit={handleLogin}
      className="login-form"
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
    >
      <motion.h2
        className="login-title"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        Welcome Back
      </motion.h2>

      {errorMessage && (
        <motion.p
          className="error-message"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {errorMessage}
        </motion.p>
      )}

      <motion.input
        type="email"
        placeholder="Email Address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        whileFocus={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
      />

      <motion.input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        whileFocus={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
      />

      <motion.button
        type="submit"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 250 }}
      >
        Log In
      </motion.button>

      <motion.p
        className="login-footer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        Don’t have an account?{" "}
        <span onClick={() => navigate("/reg")}>Register</span>
      </motion.p>
    </motion.form>
  </motion.div>
);
}