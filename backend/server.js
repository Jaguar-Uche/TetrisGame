import express from 'express'
import { connectDB } from './lib/db.js';
import dotenv from 'dotenv';
import cors from "cors";
import UserData from './models/UserData.js';
import { generateToken } from './lib/utils.js';
import accountRoutes from './routes/accountRoutes.js';
import gameRoutes from './routes/gameRoutes.js';

const app = express();

dotenv.config();

const PORT = process.env.PORT || 3000;

app.use(express.json())
app.use(cors({
    origin:"*",
    credentials:true
}))

app.use("/user", accountRoutes);

app.use("/userdata", gameRoutes)

app.use("/", (req, res) => {
    res.send("Backend is running!");
});

await connectDB();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});