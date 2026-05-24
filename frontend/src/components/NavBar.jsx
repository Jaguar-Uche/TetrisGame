import React, { useState, useContext} from 'react'
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { GameContext } from '../../context/GameContext';
import { capitalize_first_letter } from '../utils/functions';

const NavBar = () => {

    const navigate = useNavigate();

    const { authUser, logout} = useContext(AuthContext);
    const {volume, setVolume} = useContext(GameContext);


return (
    <div className="absolute top-0 left-0 w-full flex justify-between items-center px-6 py-3 bg-[#666666] z-50 text-[25px] border-b-2 border-b-black">
        <div className="flex space-x-6">
            {authUser?.role == "guest" ? (
            <>
                <div onClick={()=>{navigate('/login')}} className="cursor-pointer hover:underline">Sign In</div>
                <div onClick={()=>{navigate('/signup');}} className="cursor-pointer hover:underline">Sign Up</div>
            </>
            ) : (
            <>
                <div className="text-white ">{ capitalize_first_letter(authUser?.username)}</div>
                <div onClick={()=>{navigate('/'); logout()}} className="cursor-pointer hover:underline">Sign Out</div>
            </>
            )}
        </div>
        <div className="flex space-x-6">
            <div onClick={() => setVolume(prev => !prev)} className="cursor-pointer hover:underline">
            {volume ? "Mute" : "Unmute"}
            </div>
            
            <div onClick={()=>navigate('/leaderboards')} className="cursor-pointer hover:underline">Leaderboards</div>
        </div>
        </div>
)
}

export default NavBar