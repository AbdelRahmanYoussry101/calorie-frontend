import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import "./FoodAnalyzer.css";

const backendUrl = "https://calorie-backend-mern-production.up.railway.app";

export default function FoodAnalyzer() {
  const navigate = useNavigate();

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [serving, setServing] = useState("100g");
  const [addedToProfile, setAddedToProfile] = useState(false);
  const [query, setQuery] = useState("");
  const [loadingText, setLoadingText] = useState(false);

  

  const token = localStorage.getItem("token");

  // Expanded serving map
  const servingMap = {
    "50g": 50,
    "100g": 100,
    "200g": 200,
    "1 spoon": 15,
    "2 spoons": 30,
    "½ cup": 75,
    "1 cup": 150,
    "1 slice": 80,
    "1 piece": 120,
    "1 bowl": 300,
    "1 plate": 400,
    "1 burger": 250,
    "1 sandwich": 200,
    "1 can": 330,
  };
   useEffect(()=>{
    document.title = "FoodAnalyzer";
    
    
  }, []);


  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
      setError("");
    }
  };

  const handleAddToProfile = async (item) => {
  try {
    const response = await fetch(`${backendUrl}/addMeal`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: item.name,
        calories: Number(adjusted.calories),
        protein: Number(adjusted.protein),
        fat: Number(adjusted.fat),
        carbs: Number(adjusted.carbs),
        serving: serving,
      }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to add food");

    // Show visual feedback instead of alert
    setAddedToProfile(true);
    setTimeout(() => setAddedToProfile(false), 2000); // Reset after 2s
  } catch (err) {
    console.error("Add to profile error:", err);
    setError(err?.message || "Couldn't add food to profile");
  }
};

const handleAnalyzeText = async () => {
  if (!query.trim()) return setError("Please enter a food name");
  setLoadingText(true);
  setError("");
  setResult(null);

  try {
    const res = await fetch(`${backendUrl}/analyzeText`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ query }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to fetch nutrition");
    setResult(data);
  } catch (err) {
    console.error("Text analyze error:", err);
    setError(err.message);
  } finally {
    setLoadingText(false);
  }
};

  const handleAnalyze = async () => {
    if (!image) {
      setError("Please upload an image first");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("image", image);

    try {
      const response = await fetch(`${backendUrl}/analyzeFood`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setResult(data);
    } catch (err) {
      console.error("Analyze error:", err);
     setError(err?.message || "Failed to analyze image");
    } finally {
      setLoading(false);
    }
  };

  // Function to calculate nutrition based on selected serving
  const getAdjustedNutrition = (item) => {
    if (!item) return null;
    const grams = servingMap[serving] || 100;
    const factor = grams / item.serving_size_g;

    return {
      calories: (item.calories * factor).toFixed(1),
      protein: (item.protein_g * factor).toFixed(1),
      fat: (item.fat_total_g * factor).toFixed(1),
      carbs: (item.carbohydrates_total_g * factor).toFixed(1),
      servingSize: grams,
    };
  };

  const nutritionItem = result?.nutrition?.items?.[0];
  const adjusted = nutritionItem ? getAdjustedNutrition(nutritionItem) : null;

  
return (
  <div className="food-container">
    <motion.h2
      className="food-title"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      🍔 Food Analyzer
    </motion.h2>

    <motion.input
      type="file"
      accept="image/*"
      onChange={handleImageChange}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
    />
    {/* ===== Manual Text Input Section ===== */}
      <motion.div
        className="text-input-box"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <input
          type="text"
          placeholder="Enter food name (e.g. apple, rice, steak)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="manual-input"
        />
        <motion.button
          onClick={handleAnalyzeText}
          className="analyzeinput-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {loadingText ? "Fetching..." : "Analyze Text"}
        </motion.button>
      </motion.div>


      <div className="button-group">
        <motion.button
          className="back-btn"
          onClick={() => navigate("/prof")}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          ⬅️ Back to Profile
        </motion.button>

        <motion.button
          onClick={handleAnalyze}
          className="analyze-btn"
          disabled={loading}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {loading ? "Analyzing..." : "Analyze Image"}
        </motion.button>
      </div>

    {preview && (
      <motion.img
        src={preview}
        alt="Preview"
        className="food-preview"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6 }}
      />
    )}

    {/* show error message */}
    {error && (
      <motion.p
        className="error-text"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        {error}
      </motion.p>
    )}

    {/* backend returned no nutrition */}
    {result && result.error && (
      <motion.p
        className="error-text"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        ⚠️ {result.error}
      </motion.p>
    )}

    {/* valid nutrition info */}
    {nutritionItem && (
      <motion.div
        className="result-box"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <h3>{nutritionItem.name.toUpperCase()}</h3>

        <label className="serving-label">
          Choose Serving:
          <select
            value={serving}
            onChange={(e) => setServing(e.target.value)}
            className="serving-select"
          >
            {Object.keys(servingMap).map((key) => (
              <option key={key} value={key}>
                {key}
              </option>
            ))}
          </select>
        </label>

        {adjusted && (
          <div className="nutrition-info">
            <p>Serving: {serving}</p>
            <p>Calories: {adjusted.calories} kcal</p>
            <p>Protein: {adjusted.protein} g</p>
            <p>Fat: {adjusted.fat} g</p>
            <p>Carbs: {adjusted.carbs} g</p>
          </div>
        )}

       <motion.button
          className={`add-btn ${addedToProfile ? "added" : ""}`}
          onClick={() => handleAddToProfile(nutritionItem)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={addedToProfile}
        >
          {addedToProfile ? "✅ Added!" : "➕ Add to Profile"}
        </motion.button>

      </motion.div>
    )}
  </div>
);
}
