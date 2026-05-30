import React, { useContext } from 'react'
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { GameContext } from '../../context/GameContext';
import { capitalize_first_letter, game } from '../utils/functions'; // <-- Import game

const NavBar = () => {
    const navigate = useNavigate();

    const { authUser, logout } = useContext(AuthContext);
    const { volume, setVolume, setPaused } = useContext(GameContext); // <-- Import setPaused

    // Custom navigation wrapper to pause the game before leaving the route
    const handleNavigate = (path) => {
        if (game.session && game.running) {
            game.running = false;
            setPaused(true);
        }
        navigate(path);
    };

    return (
        <div className="absolute top-0 left-0 w-full flex justify-between items-center px-6 py-3 bg-[#666666] z-50 text-[25px] border-b-2 border-b-black">
            <div className="flex space-x-6">
                {authUser?.role === "guest" ? (
                <>
                    <div onClick={() => handleNavigate('/login')} className="cursor-pointer hover:underline">Sign In</div>
                    <div onClick={() => handleNavigate('/signup')} className="cursor-pointer hover:underline">Sign Up</div>
                </>
                ) : (
                <>
                    <div className="text-white ">{capitalize_first_letter(authUser?.username)}</div>
                    {/* Sign Out just needs navigate, the AuthContext change will auto-trigger resetGameState now! */}
                    <div onClick={() => { navigate('/'); logout(); }} className="cursor-pointer hover:underline">Sign Out</div>
                </>
                )}
            </div>
            <div className="flex space-x-6">
                <div onClick={() => setVolume(prev => !prev)} className="cursor-pointer hover:underline">
                    {volume ? "Mute" : "Unmute"}
                </div>
                
                <div onClick={() => handleNavigate('/leaderboards')} className="cursor-pointer hover:underline">Leaderboards</div>
            </div>
        </div>
    )
}

export default NavBar;