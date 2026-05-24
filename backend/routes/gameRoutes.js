import express from 'express'
import {updateDetails, getDetails, getPeakDetails, updatePeakDetails, getRankings, clearDetails} from '../controller/gameController.js';

const gameRoutes = express.Router();

gameRoutes.get("/details/:id", getDetails)//Get the user details, from his id
gameRoutes.put("/details/:id", updateDetails)//update a user details from his id
gameRoutes.put("/details/clear/:id", clearDetails)//update a user details from his id
gameRoutes.get("/peakdetails/:id", getPeakDetails) // Getting user highestscore and time to get to the highest score
gameRoutes.put("/peakdetails/:id", updatePeakDetails) // updating the highestscore and time to get to the highest score
gameRoutes.get("/ranking", getRankings) // Get all the users in descending order of score

export default gameRoutes;