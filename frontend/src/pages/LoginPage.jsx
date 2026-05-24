import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import FormHeader from "../components/FormHeader";
import FormFooter from "../components/FormFooter";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { AuthContext } from "../../context/AuthContext";
import { GameContext } from "../../context/GameContext";
import axiosInstance from "../utils/axiosInstance";
import SaveGameModal from "../components/SaveGameModal";
import { hasSufficientData } from "../utils/functions";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [pendingAuth, setPendingAuth] = useState(null);

  const [savedData, setSavedData] = useState(null);

  const { login, finalizeLogin } = useContext(AuthContext);
  const { loadGameState, resetGameState, highestScore, highestScoreTime, setHighestScore, setHighestScoreTime } = useContext(GameContext);
  const navigate = useNavigate();

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setErrorMessage(""); 

    try {
      const result = await login('login', { email, password });
    
      if (result && result.success) {
        try {
          // IMPORTANT: Update this URL to match your backend's actual save-check route
          // const saveRes = await axiosInstance.get(`/game/save/${result.user._id}`);
          // console.log(result.user)
          const saveRes = await axiosInstance.get(`/userdata/details/${result.user._id}`)
          const peakDetails = await axiosInstance.get(`/userdata/peakdetails/${result.user._id}`)
          if(peakDetails.data.success) {
            console.log(peakDetails.data)
            console.log("actual peak highscore is "+ peakDetails.data.highestScore)
            console.log("actual peak time is " + peakDetails.data.highestScore_time)
            setHighestScore(peakDetails.data.highestScore)
            setHighestScoreTime(peakDetails.data.highestScore_time)
            console.log("highest score is " +highestScore)
            console.log("time to reach highest score is " + highestScoreTime)
          }
          if (saveRes.data.success && hasSufficientData(saveRes.data.userdata)) { 
            // console.log("Save exists! Pause and show modal.")
            setPendingAuth({ user: result.user, token: result.token });
            setSavedData(saveRes.data.userdata);
            setShowModal(true); 
          } else {
            resetGameState()
            finalizeLogin(result.user, result.token);
          }
        } catch (saveErr) {
          finalizeLogin(result.user, result.token);
        }
      } else {
        setErrorMessage(result?.message || "Invalid credentials.");
      }
    } catch (err) {
      const backendMessage = err.response?.data?.message;
      setErrorMessage(backendMessage || "Login failed. Please try again.");
    }
  };

  const handleLoadSave = () => {
    if (savedData) {
      console.log(savedData)
      loadGameState(savedData);
    }
    finalizeLogin(pendingAuth.user, pendingAuth.token);
  };

  const handleNewGame = async () => {
    // Optional: await axiosInstance.delete(`/game/save/${pendingAuth.user._id}`);
    if(savedData){
      await axiosInstance.put(`userdata/details/clear/${savedData.user}`)
    }
    resetGameState();
    finalizeLogin(pendingAuth.user, pendingAuth.token);
  };

  return (
    <div
      className="min-h-screen bg-white flex flex-col"
      style={{
        fontFamily: "'Comic Sans MS', 'Permanent Marker', cursive, sans-serif",
      }}
    >
      <FormHeader />

      {/* TERNARY OPERATOR STARTS HERE */}
      {showModal ? (
        
        <div className="flex-1 flex items-center justify-center">
          <SaveGameModal 
            onContinue={handleLoadSave} 
            onNewGame={handleNewGame} 
          />
        </div>

      ) : (

        <main className="flex-1 flex items-center justify-center px-10 relative">
          <form
            onSubmit={onSubmitHandler}
            className="w-105 bg-[#dcb88f] border-[3px] border-black p-8 shadow-[10px_10px_0px_black] z-10"
          >
            <h2 className="text-center text-4xl font-bold uppercase mb-8">
              Sign In
            </h2>

            {errorMessage && (
              <div className="mb-4 p-3 bg-red-200 border-2 border-red-600 text-red-800 text-center font-bold">
                {errorMessage}
              </div>
            )}

            <div className="flex flex-col gap-5">
              <input
                type="email"
                placeholder="EMAIL"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-15 px-4 bg-white border-[3px] border-black text-xl font-bold uppercase focus:outline-none focus:bg-[#f4e0c8]"
                required
              />

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="PASSWORD"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-15 w-full px-4 pr-14 bg-white border-[3px] border-black text-xl font-bold uppercase focus:outline-none focus:bg-[#f4e0c8]"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl cursor-pointer"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="flex justify-between mt-8 gap-4">
              <button
                onClick={() => { navigate("/signup") }}
                type="button"
                className="flex-1 py-3 bg-[#6a6a6a] border-2 border-black text-xl font-bold uppercase shadow-[4px_4px_0px_black] active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer"
              >
                Sign Up
              </button>

              <button
                type="submit"
                className="flex-1 py-3 bg-[#008000] border-2 border-black text-white text-xl font-bold uppercase shadow-[4px_4px_0px_black] active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer"
              >
                Enter
              </button>
            </div>
          </form>
        </main>

      )}
      {/* TERNARY OPERATOR ENDS HERE */}

      <FormFooter login={true} />
    </div>
  );
};

export default LoginPage;