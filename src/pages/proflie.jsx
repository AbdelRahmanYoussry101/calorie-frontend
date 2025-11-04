import React, { useEffect, useState,useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "./profile.css";

const backendUrl = "https://calorie-backend-mern-production.up.railway.app";


export default function Profile() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [goalCalories, setGoalCalories] = useState("");
  const [goalProtein, setGoalProtein] = useState("");
  const [reload, setReload] = useState(false);
  const [goalReached, setGoalReached] = useState({ calories: false, protein: false });


  const [resetDayConfirmed, setResetDayConfirmed] = useState(false);
  const [resetWeekConfirmed, setResetWeekConfirmed] = useState(false);
  const [resetAllConfirmed, setResetAllConfirmed] = useState(false);


  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  useEffect(() => {
    document.title = "Profile";
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await fetch(`${backendUrl}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) throw new Error("Failed to fetch profile");

        const data = await response.json();
        setStats(data);
        setGoalCalories(data.goalCalories);
        setGoalProtein(data.goalProtein);

      const newGoalState = { calories: false, protein: false };

    if (data.totalCalories >= data.goalCalories) {
      newGoalState.calories = true;
    }
    if (data.totalProtein >= data.goalProtein) {
      newGoalState.protein = true;
    }

    // Update state if at least one is true
    if (newGoalState.calories || newGoalState.protein) {
      setGoalReached(newGoalState);

      // Hide both after 3 seconds
      setTimeout(() => setGoalReached({ calories: false, protein: false }), 3000);
    }
        
      } catch (err) {
        setErrorMessage("Could not load stats");
        console.error(err);
      }
    };

    fetchProfile();

    
  }, [token, navigate,reload]);

  function ScrollFocusItem({ children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"], // when element enters/leaves viewport
  });

  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1.1, 0.95]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.6, 1, 0.6]);

  return (
    <motion.div ref={ref} style={{ scale, opacity }}>
      {children}
    </motion.div>
  );
  }

  const handleResetDay = async () => {
  try {
    const res = await fetch(`${backendUrl}/reset-day`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to reset day");

    // Trigger reload of stats
    setReload(prev => !prev);

    // Show confirmation
    setResetDayConfirmed(true);
    setTimeout(() => setResetDayConfirmed(false), 2000); // hide after 2s
  } catch (err) {
    console.error(err);
  }
  };

  const handleResetWeek = async () => {
  try {
    const response = await fetch(`${backendUrl}/reset-week`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) throw new Error("Failed to reset week");

    // Optionally trigger reload of stats
    setReload(prev => !prev);

    // Show confirmation on button
    setResetWeekConfirmed(true);
    setTimeout(() => setResetWeekConfirmed(false), 2000); // hide after 2s
  } catch (err) {
    console.error(err);
  }
};
  const handleResetAll = async () => {
    try {
      const response = await fetch(`${backendUrl}/reset-all`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error("Failed to remove all entries");

      // Optionally trigger reload of stats
      setReload(prev => !prev);

      // Show confirmation on button
      setResetAllConfirmed(true);
      setTimeout(() => setResetAllConfirmed(false), 2000); // hide after 2s
    } catch (err) {
      console.error(err);
    }
  };



  const handleSaveGoals = async () => {
    try {
      const response = await fetch(`${backendUrl}/updateGoals`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          goalCalories: Number(goalCalories),
          goalProtein: Number(goalProtein),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error || "Failed to update goals");
        return;
      }

      setStats(data);
      setEditMode(false);
    } catch (err) {
      console.error("Goal update error:", err);
      setErrorMessage("Something went wrong updating goals.");
    }
  };

  if (errorMessage)
    return <p className="error-message">{errorMessage}</p>;
  if (!stats) return <p className="loading">Loading...</p>;

return (
  <motion.div
    className="profile-container"
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, ease: "easeOut" }}
  >
    <motion.div
      className="profile-card"
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
    >
      <div className="reset-buttons">
        <motion.button
        className="reset-btn"
        onClick={handleResetDay}
        whileHover={{ scale: 1.05, backgroundColor: "#ff6347" }}
        whileTap={{ scale: 0.95 }}
      >
        {resetDayConfirmed ? "Rested " : "Reset Today"}
      </motion.button>

      <motion.button
          className="reset-btn"
          onClick={handleResetWeek}
          whileHover={{ scale: 1.05, backgroundColor: "#ff6347" }}
          whileTap={{ scale: 0.95 }}
        >
          {resetWeekConfirmed ? "Rested " : "Reset Week"}
        </motion.button>

        <motion.button
          className="reset-btn"
          onClick={handleResetAll}
          whileHover={{ scale: 1.05, backgroundColor: "#ff6347" }}
          whileTap={{ scale: 0.95 }}
        >
          {resetAllConfirmed ? "Rested " : "Remove All"}
        </motion.button>


      </div>
      {/* Logout button */}
      <motion.button
        onClick={handleLogout}
        className="logout-btn"
        whileHover={{ scale: 1.1, backgroundColor: "#ff0000ff" }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        Logout
      </motion.button>

      {/* Go to Food Analyzer button */}
      <motion.button
        onClick={() => navigate("/foodAnalyzer")}
        className="analyze-btn"
        whileHover={{ scale: 1.05, backgroundColor: "#00bfff" }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 250 }}
      >
        🍔 Go to Food Analyzer
      </motion.button>
      {goalReached.calories && (
          <motion.div
            className="goal-popup"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            🎉 You’ve reached your calorie goal for today!
          </motion.div>
        )}

        {goalReached.protein && (
          <motion.div
            className="goal-popup"
            style={{ top: "90px" }} // 👈 small offset so they don’t overlap
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            💪 You’ve hit your protein goal — great job!
          </motion.div>
        )}


      {/* Title */}
      <motion.h2
        className="profile-title"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        Your Profile Status
      </motion.h2>

      {/* Stats Section */}
      <motion.div
        className="stats-section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <p>
          <strong>Week Start:</strong>{" "}
          {stats.weekStart
            ? new Date(stats.weekStart).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            : "N/A"}
        </p>

        {!editMode ? (
          <>
            <p>
              <strong>Goal Calories:</strong> {stats.goalCalories}
            </p>
            <p>
              <strong>Goal Protein:</strong> {stats.goalProtein}
            </p>
            <motion.button
              className="edit-btn"
              onClick={() => setEditMode(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Edit Goals
            </motion.button>
          </>
        ) : (
          <motion.div
            className="edit-form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <label>
              Goal Calories:
              <input
                type="number"
                value={goalCalories}
                onChange={(e) => setGoalCalories(e.target.value)}
              />
            </label>

            <label>
              Goal Protein:
              <input
                type="number"
                value={goalProtein}
                onChange={(e) => setGoalProtein(e.target.value)}
              />
            </label>

            <div className="edit-actions">
              <motion.button
                className="save-btn"
                onClick={handleSaveGoals}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Save
              </motion.button>
              <motion.button
                className="cancel-btn"
                onClick={() => setEditMode(false)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Cancel
              </motion.button>
            </div>
          </motion.div>
        )}

        <p>
          <strong>Total Calories:</strong> {Math.round(stats.totalCalories)}
        </p>
        <p>
          <strong>Total Protein:</strong> {Math.round(stats.totalProtein)}
        </p>
      </motion.div>

      {/* Daily Entries */}
      <motion.h3
        className="daily-title"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        Daily Entries:
      </motion.h3>

      <motion.ul
        className="daily-list"
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 },
          },
        }}
      >
        {stats.dailyStats.length > 0 ? (
          stats.dailyStats
            .slice() // makes a copy so original array isn’t changed
            .sort((a, b) => new Date(b.date) - new Date(a.date)) // newest first
            .map((day, i) => (
              <ScrollFocusItem key={i}>
                <li className="daily-item">
                  {new Date(day.date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                  : {Math.round(day.calories)} kcal, {Math.round(day.protein)}g protein
                </li>
              </ScrollFocusItem>
            ))
        ) : (
          <motion.p
            className="no-entries"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            No daily stats yet
          </motion.p>
        )}
      </motion.ul>
    </motion.div>
  </motion.div>
);

}
