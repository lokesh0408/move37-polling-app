import { Router } from "express";
import {
  createPoll,
  getPollById,
  submitVote,
} from "../controllers/pollController.js";

const router = Router();

router.post("/", createPoll);
router.get("/:id", getPollById);
router.post("/:pollId/vote", submitVote); // A simplified route for voting

export default router;
