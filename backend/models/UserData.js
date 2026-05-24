import mongoose from "mongoose";

// 1. Box Sub-schema
// Matches the object generated in your generateBoxes loop
const BoxSchema = new mongoose.Schema(
    {
        startCoordinates: { type: [Number], required: true }, // [x, y]
        endCoordinates: { type: [Number], required: true },   // [x + 25, y + 25]
        occupied: { type: Boolean, default: false },
    },
    { _id: false } // Prevents Mongoose from creating an ObjectId for all 400+ boxes to save memory
);

// 2. Shape Sub-schema
// Maps directly to the properties defined in your Shape class
const ShapeSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        A: { type: [Number], default: [0, 0] },
    },
    { _id: false }
);

// 3. Main UserData Schema
const UserDataSchema = new mongoose.Schema(
    {
        user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true, // one gameDetails per user
        },
        highestScore: { type: Number, default: null },
        highestScore_time : {type: Number, default : null},
        score: { type: Number, default: 0 },
        time: { type: Number, default: 0 },
        
        // Embed the ShapeSchema
        fallingShape: { type: ShapeSchema, default: null },
        nextShape: { type: ShapeSchema, default: null },

        // Embed the boxes
        boxes: {
            type: [BoxSchema], 
            default: []
        }
    },
    { timestamps: true }
);

const UserData = mongoose.model("UserData", UserDataSchema);

export default UserData;