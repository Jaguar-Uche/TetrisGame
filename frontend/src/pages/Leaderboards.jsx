import React, { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatTime } from '../components/GameStats'
import { capitalize_first_letter } from '../utils/functions'
import { AuthContext } from '../../context/AuthContext'
import { GameContext } from '../../context/GameContext'


const Leaderboards = () => {
    const { authUser } = useContext(AuthContext)
    const { getRanking } = useContext(GameContext);
    
    const [ranking, setRanking] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchRanking = async () => {
            const data = await getRanking();
            if (data) {
                setRanking(data);
            }
        };

        fetchRanking();
    }, [getRanking]);

    // Helper to determine row styling based on rank AND if it's the user
    const getRowStyles = (rank, isCurrentUser) => {
        let styles = "border-b transition-colors duration-200 ";

        if (isCurrentUser) {
            // If it's the user, they always get a green background to stand out.
            // But we change their TEXT color if they are top 3.
            if (rank === 1) return styles + "bg-green-600 text-yellow-300 font-bold border-yellow-400 border-2";
            if (rank === 2) return styles + "bg-green-600 text-gray-200 font-bold border-gray-300 border-2";
            if (rank === 3) return styles + "bg-green-600 text-orange-300 font-bold border-orange-400 border-2";
            
            // Standard current user
            return styles + "bg-green-600 text-white font-semibold";
        } else {
            // If it's NOT the user, give the top 3 special background colors
            if (rank === 1) return styles + "bg-yellow-100 text-yellow-800 font-bold hover:bg-yellow-200";
            if (rank === 2) return styles + "bg-gray-200 text-gray-800 font-bold hover:bg-gray-300";
            if (rank === 3) return styles + "bg-orange-100 text-orange-800 font-bold hover:bg-orange-200";
            
            // Standard other users
            return styles + "hover:bg-gray-100 text-gray-700";
        }
    };

    // Helper to add medals to the rank number
    const displayRank = (rank) => {
        if (rank === 1) return "🥇 1";
        if (rank === 2) return "🥈 2";
        if (rank === 3) return "🥉 3";
        return rank;
    };

    return (
        <div className="flex flex-col w-full text-[25px]">
            <div className="">
                <h1 onClick={() => navigate('/')} className="cursor-pointer hover:underline">Home</h1>
                <h1 className="text-center font-semibold mb-2">Leaderboards</h1>
            </div>
            <table className="w-full border-collapse text-center shadow-md rounded-lg overflow-hidden">
                <thead>
                    <tr className="border-b bg-gray-800 text-white">
                        <th className="py-3 px-3">Rank</th>
                        <th className="py-3 px-3">Player</th>
                        <th className="py-3 px-3">Score</th>
                        <th className="py-3 px-3">Time</th>
                    </tr>
                </thead>
                <tbody>
                    {ranking.map((user, index) => {
                        const isCurrentUser = user.username === authUser?.username;
                        
                        return (
                            <tr
                                key={user.rank || index}
                                className={getRowStyles(user.rank, isCurrentUser)}
                            >
                                {/* Apply the medal icons to the Rank td */}
                                <td className="py-2 px-3 tracking-widest">{displayRank(user.rank)}</td>
                                <td className="py-2 px-3">{capitalize_first_letter(user.username)}</td>
                                <td className="py-2 px-3">{user.score}</td>
                                <td className="py-2 px-3">{formatTime(user.time)}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    )
}

export default Leaderboards;