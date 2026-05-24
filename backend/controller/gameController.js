import UserData from "../models/UserData.js";
import User from "../models/User.js";

export const getDetails = async (req, res) => {
    try {
        const userId = req.params.id; 

        const userdata = await UserData.findOne({ user: userId });
        
        if (!userdata) {
            return res.status(404).json({ success: false, message: "Game data not found" });
        }

        return res.status(200).json({ success: true, userdata });
    } catch (error) {
        console.error("Error fetching user data:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export const updateDetails = async (req, res) => {
    try {
        const userId = req.params.id;

        // 1. Destructure exactly what we expect from the frontend
        const {score, time, fallingShape, nextShape, boxes } = req.body;

        // 2. Build the update payload dynamically
        // Using !== undefined allows you to pass in `null` or `0` safely
        const updateFields = {};
        if (score !== undefined) updateFields.score = score;
        if (time !== undefined) updateFields.time = time;
        if (fallingShape !== undefined) updateFields.fallingShape = fallingShape;
        if (nextShape !== undefined) updateFields.nextShape = nextShape;
        if (boxes !== undefined) updateFields.boxes = boxes;

        // 3. Update the document
        const updatedData = await UserData.findOneAndUpdate(
            { user: userId },
            { $set: updateFields },
            { 
                returnDocument: 'after', // <-- Fixes the warning
                runValidators: true 
            } 
        )
        // 4. Handle edge case where the data doesn't exist
        if (!updatedData) {
            return res.status(404).json({ 
                success: false, 
                message: "Game data not found for this user." 
            });
        }

        // 5. Success
        return res.status(200).json({ 
            success: true, 
            message: "Game details updated",
            userdata: updatedData
        });

    } catch (error) {
        console.error("Error updating details:", error);
        return res.status(500).json({ 
            success: false, 
            message: error.message || "Internal server error" 
        });
    }
};

export const clearDetails = async(req, res) => {
    try {
        const userId = req.params.id;

        // Build the update payload dynamically
        const updateFields = {};
        updateFields.score = 0;
        updateFields.time = 0;
        updateFields.fallingShape = null;
        updateFields.nextShape = null;
        updateFields.boxes = [];

        // 3. Update the document
        const updatedData = await UserData.findOneAndUpdate(
            { user: userId },
            { $set: updateFields },
            { 
                returnDocument: 'after', // <-- Fixes the warning
                runValidators: true 
            } 
        )
        // 4. Handle edge case where the data doesn't exist
        if (!updatedData) {
            return res.status(404).json({ 
                success: false, 
                message: "Game data not found for this user." 
            });
        }

        // 5. Success
        return res.status(200).json({ 
            success: true, 
            message: "Game details updated",
            userdata: updatedData
        });

    } catch (error) {
        console.error("Error updating details:", error);
        return res.status(500).json({ 
            success: false, 
            message: error.message || "Internal server error" 
        });
    }

}

// Get Peak Details
export const getPeakDetails = async (req, res) => {
    try {
        const userId = req.params.id;
        
        // Use .select() to only fetch the exact fields we need from the database
        const userData = await UserData.findOne({ user: userId }).select("highestScore highestScore_time");

        if (!userData) {
            return res.status(404).json({ success: false, message: "Game data not found for this user." });
        }

        return res.json({ 
            success: true, 
            highestScore: userData.highestScore,
            highestScore_time: userData.highestScore_time
        });
    } catch (error) {
        console.error("Error getting peak details:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// 2. Update Peak Details
export const updatePeakDetails = async (req, res) => {
    try {
        const userId = req.params.id;
        const { highestScore, highestScore_time } = req.body;

        const updateFields = {};
        if (highestScore !== undefined) updateFields.highestScore = highestScore;
        if (highestScore_time !== undefined) updateFields.highestScore_time = highestScore_time;

        const updatedData = await UserData.findOneAndUpdate(
            { user: userId },
            { $set: updateFields },
            { 
                returnDocument: 'after', // <-- Fixes the warning
                select: "highestScore highestScore_time" 
            } 
        );

        if (!updatedData) {
            return res.status(404).json({ success: false, message: "Game data not found for this user." });
        }

        return res.json({ 
            success: true, 
            message: "Peak details updated successfully",
            // highestScore: updatedData.highestScore,
            // highestScore_time: updatedData.highestScore_time
        });
    } catch (error) {
        console.error("Error updating peak details:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// 3. Get Top 10 Rankings
export const getRankings = async (req, res) => {
    try {
        // 1. Find the guest user(s) so we can exclude their IDs
        const guestUsers = await User.find({ role: "guest" }).select("_id");
        const guestIds = guestUsers.map(guest => guest._id);

        // 2. Find top 10 players, excluding guests and null scores
        const topPlayers = await UserData.find({ 
            highestScore: { $ne: null },
            user: { $nin: guestIds } // <-- Skips any UserData belonging to a guest
        })
            // Sort by highest score descending, then by fastest time ascending
            .sort({ highestScore: -1, highestScore_time: 1 })
            .limit(10)
            .populate("user", "username"); 

        // 3. Map the documents to your requested array format
        const ranking = topPlayers.map((player, index) => {
            return {
                rank: index + 1,
                username: player.user ? player.user.username : "Unknown Player",
                score: player.highestScore,
                time: player.highestScore_time
            };
        });

        return res.json({ 
            success: true, 
            ranking 
        });
    } catch (error) {
        console.error("Error fetching rankings:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};