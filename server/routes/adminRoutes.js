
import express from "express";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  getPendingPayments,
  approvePayment,
  rejectPayment,
  getDashboardStats,
} from "../controllers/adminController.js";

import {
  getPendingOrganizerRequests,
  approveOrganizerRequest,
  rejectOrganizerRequest,
} from "../controllers/organizerController.js";

const router = express.Router();

// ===============================
// ADMIN DASHBOARD
// ===============================

router.get(
  "/dashboard-stats",
  protect,
  authorize("admin"),
  getDashboardStats
);

// ===============================
// PAYMENT VERIFICATION
// ===============================

router.get(
  "/payments/pending",
  protect,
  authorize("admin"),
  getPendingPayments
);

router.patch(
  "/payments/:bookingId/approve",
  protect,
  authorize("admin"),
  approvePayment
);

router.patch(
  "/payments/:bookingId/reject",
  protect,
  authorize("admin"),
  rejectPayment
);

// ===============================
// ORGANIZER REQUEST MANAGEMENT
// ===============================

// Get all pending organizer requests
router.get(
  "/organizers/pending",
  protect,
  authorize("admin"),
  getPendingOrganizerRequests
);

// Approve organizer request
router.patch(
  "/organizers/:userId/approve",
  protect,
  authorize("admin"),
  approveOrganizerRequest
);

// Reject organizer request
router.patch(
  "/organizers/:userId/reject",
  protect,
  authorize("admin"),
  rejectOrganizerRequest
);

export default router;
