import React, { useState } from 'react'
import { game, generateBoxes } from '../utils/functions';

const Footer = () => {
    const [paused, setPaused] = useState(false);

    const onRestart = () =>{
        // console.log("You have restarted the game")
        game.session = true;
        generateBoxes()
        game.running = true;
        
    }

    const pauseGame =() => {
        game.running = !game.running;
        setPaused(prev => !prev); 
    }

return (
    <div className="fixed bottom-0 left-0 w-full flex justify-between px-6 py-3 items-center bg-[#666666] border-t-2 border-t-black z-50 text-[25px]">
            <div className="cursor-pointer">
                <button onClick={() => {
                    if(game.session) {pauseGame();};
                    
                }} className="px-4 border-2 border-black rounded
                transition-all duration-200 ease-out hover:scale-105 active:scale-95 hover:border-white hover:text-white
                ">{paused ? "Resume" : "Pause"}</button>
            </div>
            <div onClick={onRestart} className="cursor-pointer">
                <button className="px-2 border-2 rounded border-black transition-all duration-200 ease-out hover:scale-105 active:scale-95 hover:border-white hover:text-white">Restart</button>
            </div>
        </div>
    )
}

export default Footer