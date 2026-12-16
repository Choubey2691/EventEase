
import express from "express";

import {
  getMyProfile,
  getAllUsers,
  updateUserStatus,
} from "../controllers/userController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  requestOrganizer,
} from "../controllers/organizerController.js";

const router = express.Router();

// Get logged-in user profile
router.get(
  "/profile",
  protect,
  getMyProfile
);

// Submit organizer request
router.post(
  "/organizer-request",
  protect,
  requestOrganizer
);

// Get all users (Admin only)
router.get(
  "/admin/all",
  protect,
  authorize("admin"),
  getAllUsers
);

// Activate / Deactivate user (Admin only)
router.patch(
  "/admin/:userId/status",
  protect,
  authorize("admin"),
  updateUserStatus
);

export default router;
