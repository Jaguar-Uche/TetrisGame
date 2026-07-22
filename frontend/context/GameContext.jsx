import { createContext, useState, useEffect, useRef, useContext, useCallback } from "react";
import { generateBoxes, game, boxes } from "../src/utils/functions";
import { AuthContext } from "./AuthContext";
import axiosInstance from "../src/utils/axiosInstance";
import { Shape } from "../src/utils/Shape";

export const GameContext = createContext();

export const GameProvider = ({ children }) => {

    // Bring in authUser so GameContext knows who is playing
    const { authUser } = useContext(AuthContext);

    // UI State: Triggers re-renders so your React components can update
    const [fallingShape, setFallingShape] = useState(null)
    const [nextShape, setNextShape] = useState(null);
    const [score, setScore] = useState(0);
    const [time, setTime] = useState(0); 
    const [volume, setVolume] = useState(true);
    const [highestScore, setHighestScore] = useState(0);
    const [highestScoreTime, setHighestScoreTime] = useState(0);
    const [paused, setPaused] = useState(false);

    // NEW: A trigger to force the GameArea to reset its loops
    const [gameKey, setGameKey] = useState(0);

    // Canvas Refs: Holds mutable data for the game loop without triggering re-renders
    const fallingShapeRef = useRef(null);
    const nextShapeRef = useRef(null);
    const volumeRef = useRef(true);
    const bgMusicRef = useRef(null);
    const scoreRef = useRef(0);
    const timeRef = useRef(0);
    const prevUserIdRef = useRef(null);

    // Update the refs anytime the states change
    useEffect(() => { scoreRef.current = score; }, [score]);
    useEffect(() => { timeRef.current = time; }, [time]);

    // Plays the background song, for the game to work
    useEffect(() => {
        bgMusicRef.current = new Audio('/sounds/tetris.mp3');
        bgMusicRef.current.loop = true; // Loops the 3-minute song infinitely
        
        return () => {
            // Cleanup to prevent memory leaks if context unmounts
            if (bgMusicRef.current) {bgMusicRef.current.pause();bgMusicRef.current = null;}
        };
    }, []);

    useEffect(() => {
        const music = bgMusicRef.current;
        if (!music) return;

        // 1. Define unlockAudio at the effect level so the cleanup block can see it
        const unlockAudio = () => {
            // removes the eventlistener, so it doesnt stack up and become plenty
            document.removeEventListener('click', unlockAudio);
            document.removeEventListener('keydown', unlockAudio);
            
            if (volume && !paused && game.running) {
                music.play().catch(e => console.log("Still blocked:", e));
            }
        };

        // Tries to play the audio.
        const attemptPlay = () => {
            if (volume && !paused && game.running) {
                const playPromise = music.play();
                
                if (playPromise !== undefined) {
                    playPromise.catch(err => {
                        console.log("Autoplay prevented. Waiting for first interaction...");
                        
                        // 2. Attach the listener
                        document.addEventListener('click', unlockAudio);
                        document.addEventListener('keydown', unlockAudio);
                    });
                }
            } else {
                music.pause();
            }
        };

        attemptPlay();

        return () => {
            // 3. Now we are removing the ACTUAL listener we attached!
            document.removeEventListener('click', unlockAudio);
            document.removeEventListener('keydown', unlockAudio);
        };
    }, [volume, paused, gameKey, authUser]);

    // Functions 
    const getRanking = useCallback(async () => {
        try {
            // returns the rankings of the users from the backend
            const { data } = await axiosInstance.get("/userdata/ranking");
            if(data.success) return data.ranking;
            return [];
        } catch(error) {
            console.error("AXIOS ERROR:", error.response?.data || error.message); 
            return [];
        }
    }, []);

    const loadGameState = useCallback((savedData) => {
        // 
        if (!savedData) return;
        // sets the fallingshape and the nextshape from the data got from backend
        const loadedFalling = Shape.fromDatabase(savedData.fallingShape);
        const loadedNext = Shape.fromDatabase(savedData.nextShape);
        // since nextshape does not have coordinates, you set it here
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
        setPaused(false);

        // 6. Trigger GameArea to wipe old intervals and restart
        setGameKey(prev => prev + 1);
    }, []);

    const resetGameState = useCallback(() => {
        setScore(0);
        setTime(0);
        setFallingShape(null);
        setNextShape(null);
        fallingShapeRef.current = null; 
        nextShapeRef.current = null;
        generateBoxes(); 
        game.running = true;
        game.session = true;
        setPaused(false);

        if (bgMusicRef.current) {
            bgMusicRef.current.currentTime = 0; 
        }

        setGameKey(prev => prev + 1); // Trigger restart
    }, []);

    const saveGameState = useCallback(() => {
        // Dont save if its a guest or if the game hasnt really started
        if (!authUser || authUser.role === 'guest') return;
        if (scoreRef.current === 0 && !fallingShapeRef.current) return;

        const payload = {
            score: scoreRef.current,
            time: timeRef.current,
            fallingShape: fallingShapeRef.current,
            nextShape: nextShapeRef.current,
            boxes,
        };

        axiosInstance.put(`/userdata/details/${authUser._id}`, payload)
            .catch(err => console.error("Failed to save mid-match:", err));
    }, [authUser]);

    useEffect(() => {
        const currentUserId = authUser?._id || 'guest';
        
        // ONLY reset the game if a user ACTUALLY switched accounts, not on initial load
        if (prevUserIdRef.current && prevUserIdRef.current !== currentUserId) {
            resetGameState();
        }
        
        prevUserIdRef.current = currentUserId;

        // ... (Keep your existing fetchPeakDetails logic here) ...
        const fetchPeakDetails = async () => {
            if (authUser && authUser.role !== 'guest') {
                try {
                    const peakDetails = await axiosInstance.get(`/userdata/peakdetails/${authUser._id}`);
                    if (peakDetails.data.success) {
                        setHighestScore(peakDetails.data.highestScore || 0);
                        setHighestScoreTime(peakDetails.data.highestScore_time || 0);
                    }
                } catch (error) {
                    console.error("Failed to fetch high score on initialization:", error);
                }
            } else if (!authUser || authUser.role === 'guest') {
                setHighestScore(0);
                setHighestScoreTime(0);
            }
        };

        fetchPeakDetails();
    }, [authUser, resetGameState]);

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

    
    useEffect(() => {
        generateBoxes();
        game.running = true;
        game.session = true;
    }, []);

    // Pause game when user switches tabs or minimizes the window
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden && game.session && game.running) {
                game.running = false;
                setPaused(true);
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        
        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, []);

    // 5. HANDLE TAB CLOSE / WINDOW CLOSE / PAGE REFRESH
    useEffect(() => {
    const handleBeforeUnload = (e) => {
        if (authUser && authUser.role !== 'guest' && game.session) {
            
            // 1. Safely extract ONLY the name and A position for the backend
            const currentFalling = fallingShapeRef.current;
            const currentNext = nextShapeRef.current;

            const simplifiedFallingShape = currentFalling ? {
                name: currentFalling.name,
                A: currentFalling.A
            } : null;

            const simplifiedNextShape = currentNext ? {
                name: currentNext.name,
                A: currentNext.A
            } : null;

            // 2. Build the payload with the stripped-down shapes
            const payload = {
                score: scoreRef.current,
                time: timeRef.current,
                fallingShape: simplifiedFallingShape,
                nextShape: simplifiedNextShape,
                boxes: boxes
            };

            const token = localStorage.getItem('token');
            
            // We MUST use raw fetch with `keepalive: true` here. 
            // Axios will get canceled by the browser closing, but this forces the browser
            // to finish sending the data in the background!
            fetch(`${import.meta.env.VITE_BACKEND_URL}/userdata/details/${authUser._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'token': token
                },
                body: JSON.stringify(payload),
                keepalive: true 
            });
        }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
}, [authUser]);

    // The bundle of data accessible to any component
    const value={nextShape,fallingShape,gameKey,highestScore,highestScoreTime,paused,score,time,volume,
                setNextShape,setFallingShape,setGameKey,setHighestScore,setHighestScoreTime,setPaused,setScore,setTime,setVolume,
                nextShapeRef,fallingShapeRef,bgMusicRef,volumeRef,
                getRanking,loadGameState,resetGameState,saveGameState
    };

return (
    <GameContext.Provider value={value}>
        {children}
    </GameContext.Provider>
);
};