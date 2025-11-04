import React, { useEffect,useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "./reg.css";

const backendUrl = "https://calorie-backend-mern-production.up.railway.app";

export default function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  useEffect(()=>{
      document.title = "Registration";
    }, []);

  async function handleRegister(e) {
    e.preventDefault();
    setErrorMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    try {
      const response = await fetch(`${backendUrl}/reg`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      if (!response.ok) {
        setErrorMessage("Registration failed");
        return;
      }

      alert("Registration successful!");
      navigate("/login");
    } catch (err) {
      console.error("Registration error:", err);
      setErrorMessage("Something went wrong. Try again later.");
    }
  }

  return (
  <motion.div
    className="register-container"
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, ease: "easeOut" }}
  >
    <motion.form
      onSubmit={handleRegister}
      className="register-form"
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
    >
      <motion.h2
        className="register-title"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        Create an Account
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
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
        whileFocus={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
      />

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

      <motion.input
        type="password"
        placeholder="Confirm Password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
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
        Register
      </motion.button>

      <motion.p
        className="register-footer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        Already have an account?{" "}
        <span onClick={() => navigate("/login")}>Login</span>
      </motion.p>
    </motion.form>
  </motion.div>
);
}
