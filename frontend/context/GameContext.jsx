import { createContext, useState, useEffect, useRef, useContext, useCallback } from "react";
import { generateBoxes, game, boxes } from "../src/utils/functions";
import { AuthContext } from "./AuthContext";
import axiosInstance from "../src/utils/axiosInstance";
import { Shape } from "../src/utils/Shape";

export const GameContext = createContext();

export const GameProvider = ({ children }) => {

    // UI State: Triggers re-renders so your React components can update
    const [fallingShape, setFallingShape] = useState(null)
    const [nextShape, setNextShape] = useState(null);
    const [score, setScore] = useState(0);
    const [time, setTime] = useState(0); // <-- Timer state moved here
    const [volume, setVolume] = useState(true);
    const [highestScore, setHighestScore] = useState(0);
    const [highestScoreTime, setHighestScoreTime] = useState(0);

    // NEW: A trigger to force the GameArea to reset its loops
    const [gameKey, setGameKey] = useState(0);

    // Canvas Refs: Holds mutable data for the game loop without triggering re-renders
    const fallingShapeRef = useRef(null);
    const nextShapeRef = useRef(null);
    const volumeRef = useRef(true);

    // Functions 
    const getRanking = useCallback(async () => {
        try {
            const { data } = await axiosInstance.get("/userdata/ranking");
            console.log("SUCCESS DATA:", data);
            if(data.success) return data.ranking;
            return [];
        } catch(error) {
            // Change this to error.response to see the exact message from your backend
            console.error("AXIOS ERROR:", error.response?.data || error.message); 
            return [];
        }
    }, []);

    const loadGameState = useCallback((savedData) => {
        if (!savedData) return;
        // 1. Pass the whole object, not just the name string!
        const loadedFalling = Shape.fromDatabase(savedData.fallingShape);
        const loadedNext = Shape.fromDatabase(savedData.nextShape);
        loadedNext.A =[0,0]

        // 2. Update React State
        setFallingShape(loadedFalling);
        setNextShape(loadedNext);
        
        // 3. CRITICAL: Update Canvas Refs instantly so the game loop sees them
        fallingShapeRef.current = loadedFalling;
        nextShapeRef.current = loadedNext;

        // 4. Restore score and time
        setScore(savedData.score || 0);
        setTime(savedData.time || 0);

        // 5. Restore grid
        if (savedData.boxes) {
            boxes.length = 0;
            boxes.push(...savedData.boxes);
        }

        game.running = true;
        game.session = true;

        // 6. Trigger GameArea to wipe old intervals and restart
        setGameKey(prev => prev + 1);
    }, []);

    const resetGameState = useCallback(() => {
        setScore(0);
        setTime(0);
        setFallingShape(null);
        setNextShape(null);
        fallingShapeRef.current = null; // Clear refs here too!
        nextShapeRef.current = null;
        generateBoxes(); 
        game.running = true;
        game.session = true;
        setGameKey(prev => prev + 1); // Trigger restart
    }, []);

    // Keep the ref in sync with the state so the setInterval always has the latest shape
    useEffect(() => {
        nextShapeRef.current = nextShape;
    }, [nextShape]);

    useEffect(() => {
        volumeRef.current = volume;
    }, [volume]);

    useEffect(() => {
        const timerInterval = setInterval(() => {
        // Only increment time if the game is actively running
        if (game.running) {
            setTime((prevTime) => prevTime + 1);
        }
        }, 1000);

        return () => clearInterval(timerInterval);
    }, []);

  // The bundle of data accessible to any component
    const value = {
        nextShape,
        fallingShape,
        gameKey,
        highestScore,
        highestScoreTime,
        setHighestScore,
        setHighestScoreTime,
        setFallingShape,
        setNextShape,
        nextShapeRef,
        fallingShapeRef,
        score,
        setScore,
        time,    // <-- Expose time
        setTime, 
        volume, setVolume, volumeRef,
        getRanking,
        loadGameState,
        resetGameState
    };

    useEffect(() => {
        generateBoxes();
        game.running = true;
        game.session = true;
    }, []);

return (
    <GameContext.Provider value={value}>
        {children}
    </GameContext.Provider>
);
};