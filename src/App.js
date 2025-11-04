import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/login"
import Reg   from  "./pages/reg"
import Prof from "./pages/proflie"
import FoodAnalyzer from "./pages/foodanalyzer"


export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/reg" element={<Reg />} />
        <Route path="/prof" element={<Prof/>} />
        <Route path="/foodAnalyzer" element={<FoodAnalyzer/>} />
      </Routes>
    </>
  );
}
