import React, { useContext } from 'react';
import { GameContext } from '../../context/GameContext'; // Adjust path based on your folder structure

export const formatTime = (seconds) => {
    if (seconds == null) return "00:00:00";
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2,'0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const GameStats = () => {
    // Pull time and score directly from Context instead of props
    const { time, score } = useContext(GameContext);

    return (
        <div className="w-50 h-50 flex flex-col items-center justify-around bg-[green] text-[25px] text-white border-2 border-black">
            <div className="flex items-center gap-2 mb-2 bg-card/50 backdrop-blur border-primary/20">
                <span className="text-xs text-muted-foreground text-[20px]">TIME : {formatTime(time)}</span>
            </div>
            <p>SCORE: {score}</p>
        </div>
    );
};

export default GameStats;