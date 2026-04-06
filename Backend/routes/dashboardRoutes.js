import express from "express";
import {
  getSummary,
  getCategorySummary,
  getRecentActivity,
  getMonthlyTrends,
  getWeeklyTrends,
} from "../controllers/dashboardController.js";

import verifyAuth from "../middleware/verifyAuth.js";
import { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// analytics (restricted)
router.get(
  "/summary",
  verifyAuth,
  authorizeRoles("viewer", "analyst", "admin"),
  getSummary
);

router.get(
  "/category",
  verifyAuth,
  authorizeRoles("analyst", "admin"),
  getCategorySummary
);

router.get(
  "/recent",
  verifyAuth,
  authorizeRoles("analyst", "admin"),
  getRecentActivity
);

router.get(
  "/monthly-trends",
   verifyAuth,
  authorizeRoles("analyst", "admin"), 
  getMonthlyTrends
);

router.get(
  "/weekly-trends", 
  verifyAuth, 
  authorizeRoles("analyst", "admin"), 
  getWeeklyTrends
);

export default router;