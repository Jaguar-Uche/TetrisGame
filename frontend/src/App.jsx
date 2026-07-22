import { useState, useContext } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import heroImg from "./assets/hero.png";
import { Toaster } from "react-hot-toast";
import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import Leaderboards from "./pages/Leaderboards";
import { AuthContext } from "../context/AuthContext";

function App() {
  const { authUser, loading } = useContext(AuthContext);

  return (
    <>
      <Toaster />
      {loading ? (
        <div className="text-center mt-10">Loading...</div>
      ) : (
        <Routes>
          <Route
            path="/"
            element={authUser ? <HomePage /> : <Navigate to="/login" />}
          />
          <Route
            path="/login"
            element={
              authUser?.role != "guest" ? <Navigate to="/" /> : <LoginPage />
            }
          />
          <Route
            path="/signup"
            element={
              authUser?.role != "guest" ? <Navigate to="/" /> : <SignupPage />
            }
          />
          <Route path="/leaderboards" element={<Leaderboards />} />
        </Routes>
      )}
    </>
  );
}

export default App;
