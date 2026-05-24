import bcrypt from 'bcryptjs';
import { generateToken } from "../lib/utils.js";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import UserData from '../models/UserData.js';

export const signup = async (req, res) => {
    const { username, email, password } = req.body;

    try {
        // 1. Validate Input
        if (!username || !email || !password) {
            return res.status(400).json({ success: false, message: "Missing Fields" });
        }

        // 2. Check if email or username is already taken (One fast DB query instead of two)
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        
        if (existingUser) {
            if (existingUser.email === email) {
                return res.status(400).json({ success: false, message: "Email already taken" });
            }
            return res.status(400).json({ success: false, message: "Name already taken" });
        }

        // 3. Hash Password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Create the User
        const newUser = await User.create({ 
            username, 
            email, 
            password: hashedPassword 
        });

        // 5. Initialize Game Data (With Rollback Protection)
        try {
            await UserData.create({ user: newUser._id });
        } catch (dataError) {
            // Rollback: Delete the user if UserData fails, then exit
            await User.findByIdAndDelete(newUser._id);
            console.error("Game data initialization failed:", dataError);
            return res.status(500).json({ 
                success: false, 
                message: "Failed to initialize game data. Please try again." 
            });
        }

        // 6. Success!
        return res.status(201).json({ 
            success: true, 
            message: "User and game data created successfully!" 
        });

    } catch (error) {
        // This catches any other unexpected errors in the route
        console.error("Error during signup:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Missing Fields" });
        }
        // otherwise find it normally so we can compare it
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, message: "User does not exist" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({ success: false, message: "Invalid password" });
        }

        // Remove the password hash before sending the user object to the frontend
        const userObj = user.toObject();
        delete userObj.password;

        const token = generateToken(user._id);
        
        res.json({
            success: true,
            message: "Login successful",
            user: userObj,
            token,
        });
    } catch (error) {
        console.error("Error during login:", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
}

export const checkAuth = async (req, res) => {
    try {
        let token;
        let user;
        token = req.headers.token;
        if(!token){
            user = await User.findOne({role:"guest"}).select("-password");
            if(!user){
                return res.status(500).json({ success: false, message: 'Guest user not found' });
            }
        }else{
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                user = await User.findById(decoded.id).select("-password");
            } catch (err) {
                // Token is expired/invalid. Let it fall through so user remains undefined.
                user = null; 
            }
            if (!user) {
                user = await User.findOne({role:"guest"}).select("-password");
                if(!user){
                    return res.status(500).json({ success: false, message: 'Guest user not found' });
                }
            }
        }

        token = generateToken(user._id);
        res.json({ success: true, user, token });
    } catch (error) {
        res.status(401).json({
        success: false,
        message: error.message || "Unauthorized",
        });
    }

}