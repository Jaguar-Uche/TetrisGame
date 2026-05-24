import React from "react";

const SaveGameModal = ({ onContinue, onNewGame }) => {
return (
    // Overlay backdrop
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center px-4" style={{ fontFamily: "'Comic Sans MS', 'Permanent Marker', cursive, sans-serif" }}>
      {/* Modal Box */}
        <div className="w-full max-w-md bg-[#dcb88f] border-[3px] border-black p-8 shadow-[10px_10px_0px_black] relative">
            <h2 className="text-center text-3xl font-bold uppercase mb-4">Save Found!</h2>
            
            <p className="text-center text-lg font-bold mb-8">We found a previous saved game. Do you want to pick up where you left off, or start fresh?</p>

            <div className="flex flex-col gap-4">
                <button onClick={onContinue} className="w-full py-3 bg-[#008000] border-2 border-black text-white text-xl font-bold uppercase shadow-[4px_4px_0px_black] active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer">
                    Load Saved Game
                </button>

                <button onClick={onNewGame} className="w-full py-3 bg-[#e63946] border-2 border-black text-white text-xl font-bold uppercase shadow-[4px_4px_0px_black] active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer">
                    Start New Game (Overwrite)
                </button>
            </div>
        </div>
    </div>
);
};

export default SaveGameModal;