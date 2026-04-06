import express from "express";
import {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord,
  getRecordById, // 🔥 NEW
} from "../controllers/recordController.js";

import verifyAuth from "../middleware/verifyAuth.js";
import { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// create record → only admin
router.post(
  "/",
  verifyAuth,
  authorizeRoles("admin"),
  createRecord
);

// get all records → all logged-in users
router.get(
  "/",
  verifyAuth,
  authorizeRoles("viewer", "analyst", "admin"),
  getRecords
);

// 🔥 get single record by id
router.get(
  "/:id",
  verifyAuth,
  authorizeRoles("viewer", "analyst", "admin"),
  getRecordById
);

// update record → only admin
router.put(
  "/:id",
  verifyAuth,
  authorizeRoles("admin"),
  updateRecord
);

// delete record → only admin
router.delete(
  "/:id",
  verifyAuth,
  authorizeRoles("admin"),
  deleteRecord
);

export default router;