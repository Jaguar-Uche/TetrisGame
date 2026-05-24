import React, { useState, useContext } from "react";
import FormHeader from "../components/FormHeader";
import FormFooter from "../components/FormFooter";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const SignupPage = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { login, authUser } = useContext(AuthContext);

  const navigate = useNavigate();

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    login('signup', { username, email, password });
  };

  return (
    <div
      className="h-screen overflow-hidden bg-white flex flex-col"
      style={{
        fontFamily:
          "'Comic Sans MS', 'Permanent Marker', cursive, sans-serif",
      }}
    >
      {/* TOP BAR */}
      <FormHeader/>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex items-center justify-center px-10 relative overflow-visible">
        <form
          onSubmit={onSubmitHandler}
          className="w-105 bg-[#dcb88f] border-[3px] border-black p-8 shadow-[10px_10px_0px_black] z-10"
        >
          <h2 className="text-center text-4xl font-bold uppercase mb-8">
            Sign Up
          </h2>

          {/* Inputs */}
          <div className="flex flex-col gap-5">
            <input
              type="text"
              placeholder="USERNAME"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-15 px-4 bg-white border-[3px] border-black text-xl font-bold uppercase focus:outline-none focus:bg-[#f4e0c8]"
              required
            />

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

          {/* Buttons */}
          <div className="flex justify-between mt-8 gap-4">
            <button
            onClick={()=> {navigate("/login")}}
              type="button"
              className="flex-1 py-3 bg-[#6a6a6a] border-2 border-black text-xl font-bold uppercase shadow-[4px_4px_0px_black] active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer"
            >
              Sign In
            </button>

            <button
              type="submit"
              className="flex-1 py-3 bg-[#008000] border-2 border-black text-white text-xl font-bold uppercase shadow-[4px_4px_0px_black] active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer"
            >
              Create
            </button>
          </div>
        </form>
      </main>

      {/* FOOTER */}
      <FormFooter login={false}/>
    </div>
  );
};

export default SignupPage;