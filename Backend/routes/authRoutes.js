import express from "express";
import {
  handleSignUp,
  handleSignin,
  verifyUser,
} from "../controllers/authController.js";

import verifyAuth from "../middleware/verifyAuth.js";

const router = express.Router();

// signup
router.post("/register", handleSignUp);

// signin
router.post("/login", handleSignin);

// verify user (protected)
router.get("/me", verifyAuth, verifyUser);

export default router;