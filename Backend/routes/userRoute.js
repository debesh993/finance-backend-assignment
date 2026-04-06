import express from "express";
import {
  createUser,
  getUsers,
  updateUser,
} from "../controllers/userController.js";

import verifyAuth from "../middleware/verifyAuth.js";
import { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// create user → only admin
router.post("/", verifyAuth, authorizeRoles("admin"), createUser);

// get all users → only admin
router.get("/", verifyAuth, authorizeRoles("admin"), getUsers);

// update user (role / status) → only admin
router.patch("/:id", verifyAuth, authorizeRoles("admin"), updateUser);

export default router;