import express from 'express'
import { checkAuth, login, signup } from '../controller/accountController.js';

const accountRoutes = express.Router();

accountRoutes.get("/status", checkAuth);
accountRoutes.post("/login", login);
accountRoutes.post("/signup", signup);

export default accountRoutes;