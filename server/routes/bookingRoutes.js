
import express from "express";

import {
  createBooking,
  getMyBookings,
  cancelBooking,
  submitUpiPayment,
  verifyTicket,
  getAllBookingsAdmin,
} from "../controllers/bookingController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// CREATE BOOKING
router.post("/", protect, createBooking);

// GET LOGGED-IN USER BOOKINGS
router.get("/my-bookings", protect, getMyBookings);

// GET ALL BOOKINGS (ADMIN ONLY)
router.get(
  "/admin/all",
  protect,
  authorize("admin"),
  getAllBookingsAdmin
);

// CANCEL BOOKING
router.patch("/:bookingId/cancel", protect, cancelBooking);

// SUBMIT UPI PAYMENT
router.post("/:bookingId/submit-payment", protect, submitUpiPayment);

// VERIFY / SCAN TICKET
router.post("/verify-ticket", protect, verifyTicket);

export default router;
