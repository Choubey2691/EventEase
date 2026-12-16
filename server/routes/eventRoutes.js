
import express from "express";
import {
  createEvent,
  getAllEvents,
  publishEvent,
  getOrganizerEvents,
  updateEvent,
  deleteEvent,
  getAllEventsAdmin,
} from "../controllers/eventController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();
// Get all events (Admin only)
router.get(
  "/admin/all",
  protect,
  authorize("admin"),
  getAllEventsAdmin
);

// Public: Get all published events
router.get("/", getAllEvents);

// Organizer/Admin: Get their managed events
router.get(
  "/my-events",
  protect,
  authorize("organizer", "admin"),
  getOrganizerEvents
);

// Organizer/Admin: Create event
router.post(
  "/",
  protect,
  authorize("organizer", "admin"),
  createEvent
);

// Organizer/Admin: Publish event
router.patch(
  "/:id/publish",
  protect,
  authorize("organizer", "admin"),
  publishEvent
);

// Organizer/Admin: Update event
router.put(
  "/:id",
  protect,
  authorize("organizer", "admin"),
  updateEvent
);

// Organizer/Admin: Cancel event
router.delete(
  "/:id",
  protect,
  authorize("organizer", "admin"),
  deleteEvent
);

export default router;
