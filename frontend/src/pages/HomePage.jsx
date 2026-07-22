import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";
import MainContent from "../components/MainContent";
import Footer from "../components/Footer";

// IMPORT `game` ALONG WITH YOUR OTHER UTILS
import { GameContext } from "../../context/GameContext";
import { formatTime } from "../components/GameStats";
import { capitalize_first_letter, game } from "../utils/functions";

const HomePage = () => {
  const [hasStarted, setHasStarted] = useState(false);

  // PULL setPaused AND setGameKey FROM CONTEXT
  const { getRanking, setPaused, setGameKey } = useContext(GameContext);
  const [topPlayers, setTopPlayers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTopPlayers = async () => {
      const data = await getRanking();
      if (data) {
        setTopPlayers(data.slice(0, 5));
      }
    };

    if (!hasStarted) {
      fetchTopPlayers();
    }
  }, [getRanking, hasStarted]);

  // NEW START HANDLER: Wakes up the game state safely
  const handleStartGame = () => {
    setHasStarted(true);

    // 1. Force the game state to active (in case it was paused by tab-switching)
    game.running = true;
    setPaused(false);

    // 2. Incrementing the gameKey forces GameArea's useEffect to fire freshly,
    // guaranteeing the setInterval game loop starts perfectly!
    setGameKey((prev) => prev + 1);
  };

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden relative bg-gray-50">
      {hasStarted ? (
        <>
          <NavBar />
          <MainContent />
          <Footer />
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center w-full px-4 overflow-y-auto">
          <h1 className="text-4xl font-bold mb-8 text-gray-800">
            Ready to Play?
          </h1>

          {/* ATTACH THE NEW HANDLER HERE */}
          <button
            onClick={handleStartGame}
            className="px-10 py-4 bg-green-600 text-white font-bold rounded-lg text-3xl hover:bg-green-700 transition-colors duration-200 mb-12 shadow-lg border-b-4 border-green-800 active:border-b-0 active:mt-4"
          >
            Click to Start Game
          </button>

          <div className="w-full max-w-2xl shadow-md rounded-lg overflow-hidden border">
            <div className="flex justify-between items-center bg-gray-800 py-3 px-4">
              <h2 className="text-white font-semibold text-lg">Top Players</h2>
              <button
                onClick={() => navigate("/leaderboards")}
                className="text-sm text-gray-300 hover:text-white hover:underline transition-colors"
              >
                Full Leaderboard
              </button>
            </div>

            <table className="w-full text-center bg-white">
              <tbody>
                {topPlayers.map((user, index) => (
                  <tr
                    key={user.rank || index}
                    className="border-b hover:bg-gray-100 text-gray-700 transition-colors"
                  >
                    <td className="py-3 px-4 tracking-widest text-left text-lg">
                      {user.rank === 1
                        ? "🥇 1"
                        : user.rank === 2
                          ? "🥈 2"
                          : user.rank === 3
                            ? "🥉 3"
                            : user.rank}
                    </td>
                    <td className="py-3 px-4 font-medium text-lg">
                      {capitalize_first_letter(user.username)}
                    </td>
                    <td className="py-3 px-4 text-lg">{user.score} pts</td>
                    <td className="py-3 px-4 text-gray-500 text-lg">
                      {formatTime(user.time)}
                    </td>
                  </tr>
                ))}
                {topPlayers.length === 0 && (
                  <tr>
                    <td colSpan="4" className="py-6 text-gray-500 text-lg">
                      Loading leaderboards...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
