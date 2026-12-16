
import crypto from "crypto";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Event from "../models/Event.js";
import QRCode from "qrcode";

// CREATE BOOKING
export const createBooking = async (req, res) => {
  let reservedEvent = null;
  let reservedQuantity = 0;

  try {
    const { eventId, ticketQuantity } = req.body;
    const quantity = Number(ticketQuantity);

    if (
      !mongoose.isValidObjectId(eventId) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 10
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid event ID and ticket quantity (1-10)",
      });
    }

    const event = await Event.findOne({
      _id: eventId,
      status: "published",
      endDate: { $gte: new Date() },
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found or event is no longer available",
      });
    }

    const totalAmount = event.ticketPrice * quantity;
    const bookingId = `EE-${crypto.randomUUID()}`;

    // PAID BOOKING
    if (totalAmount > 0) {
      const booking = await Booking.create({
        bookingId,
        user: req.user._id,
        event: event._id,
        ticketQuantity: quantity,
        ticketPrice: event.ticketPrice,
        totalAmount,
        paymentStatus: "pending",
        paymentMethod: "upi",
        paymentSubmissionStatus: "not_submitted",
        bookingStatus: "pending",
      });

      return res.status(201).json({
        success: true,
        message: "Booking initiated. Complete UPI payment to confirm.",
        booking,
      });
    }

    // FREE BOOKING - RESERVE TICKETS
    reservedEvent = await Event.findOneAndUpdate(
      {
        _id: event._id,
        status: "published",
        availableTickets: { $gte: quantity },
      },
      {
        $inc: { availableTickets: -quantity },
      },
      { new: true }
    );

    if (!reservedEvent) {
      return res.status(409).json({
        success: false,
        message: "Not enough tickets available",
      });
    }

    reservedQuantity = quantity;

    const qrData = JSON.stringify({
      bookingId,
      eventId: event._id.toString(),
      userId: req.user._id.toString(),
    });

    const qrCode = await QRCode.toDataURL(qrData, {
  errorCorrectionLevel: "H",
  type: "image/png",
  width: 800,
  margin: 4,
  color: {
    dark: "#000000",
    light: "#FFFFFF",
  },
});

    const booking = await Booking.create({
      bookingId,
      user: req.user._id,
      event: event._id,
      ticketQuantity: quantity,
      ticketPrice: 0,
      totalAmount: 0,
      paymentStatus: "paid",
      paymentMethod: "free",
      bookingStatus: "confirmed",
      qrCode,
    });

    return res.status(201).json({
      success: true,
      message: "Free tickets booked successfully",
      booking,
    });
  } catch (error) {
    if (reservedEvent && reservedQuantity > 0) {
      try {
        await Event.findByIdAndUpdate(reservedEvent._id, {
          $inc: { availableTickets: reservedQuantity },
        });
      } catch (restoreError) {
        console.error("Ticket Restore Error:", restoreError);
      }
    }

    console.error("Create Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create booking",
    });
  }
};

// GET MY BOOKINGS
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id,
    })
      .populate(
        "event",
        "title category venue city startDate endDate bannerImage"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalBookings: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get My Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch bookings",
    });
  }
};

// SUBMIT UPI PAYMENT DETAILS
export const submitUpiPayment = async (req, res) => {
  try {
    const { upiTransactionId } = req.body;

    const transactionId = String(upiTransactionId || "")
      .trim()
      .toUpperCase();

    if (!/^[A-Z0-9]{8,30}$/.test(transactionId)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid UPI transaction ID (8-30 letters or digits)",
      });
    }

    const booking = await Booking.findOne({
      bookingId: req.params.bookingId,
      user: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.bookingStatus !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This booking cannot accept payment details",
      });
    }

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "Payment is already completed",
      });
    }

    if (booking.totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "UPI payment is not required for this booking",
      });
    }

    if (
      booking.paymentSubmissionStatus === "approved" ||
      booking.paymentSubmissionStatus === "pending"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details have already been submitted",
      });
    }

    const duplicateTransaction = await Booking.findOne({
      upiTransactionId: transactionId,
      _id: { $ne: booking._id },
      paymentSubmissionStatus: {
        $in: ["pending", "approved"],
      },
    });

    if (duplicateTransaction) {
      return res.status(409).json({
        success: false,
        message: "This transaction ID has already been submitted",
      });
    }

    booking.paymentMethod = "upi";
    booking.upiTransactionId = transactionId;
    booking.paymentSubmissionStatus = "pending";
    booking.paymentStatus = "pending";
    booking.paymentSubmittedAt = new Date();
    booking.paymentReviewedAt = null;
    booking.paymentReviewedBy = null;
    booking.paymentReviewNote = "";

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Payment details submitted. Waiting for admin verification.",
      booking: {
        bookingId: booking.bookingId,
        totalAmount: booking.totalAmount,
        upiTransactionId: booking.upiTransactionId,
        paymentStatus: booking.paymentStatus,
        paymentSubmissionStatus: booking.paymentSubmissionStatus,
        bookingStatus: booking.bookingStatus,
      },
    });
  } catch (error) {
    console.error("UPI Payment Submission Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit payment details",
    });
  }
};

// CANCEL BOOKING
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      bookingId: req.params.bookingId,
      user: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.bookingStatus === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled",
      });
    }

    if (
      booking.paymentStatus === "paid" &&
      booking.paymentMethod !== "free"
    ) {
      return res.status(400).json({
        success: false,
        message: "Paid booking cancellation requires refund processing",
      });
    }

    // RESTORE TICKETS FOR CONFIRMED FREE BOOKINGS
    if (booking.bookingStatus === "confirmed") {
      const updatedEvent = await Event.findOneAndUpdate(
        {
          _id: booking.event,
          $expr: {
            $lte: [
              "$availableTickets",
              {
                $subtract: ["$totalTickets", booking.ticketQuantity],
              },
            ],
          },
        },
        {
          $inc: {
            availableTickets: booking.ticketQuantity,
          },
        },
        { new: true }
      );

      if (!updatedEvent) {
        return res.status(409).json({
          success: false,
          message: "Unable to restore ticket availability",
        });
      }
    }

    booking.bookingStatus = "cancelled";
    booking.qrCode = "";

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    console.error("Cancel Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel booking",
    });
  }
};

// VERIFY / SCAN TICKET
export const verifyTicket = async (req, res) => {
  try {
    const { bookingId } = req.body;

    if (!bookingId || typeof bookingId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid booking ID is required",
      });
    }

    const booking = await Booking.findOne({ bookingId })
      .populate("event", "title venue city startDate organizer")
      .populate("user", "fullName email");

    if (!booking || !booking.event || !booking.user) {
      return res.status(404).json({
        success: false,
        message: "Invalid ticket. Booking not found.",
      });
    }

    const isAdmin = req.user.role === "admin";

    const isOrganizer =
      req.user.role === "organizer" &&
      booking.event.organizer.toString() === req.user._id.toString();

    if (!isAdmin && !isOrganizer) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to verify this ticket",
      });
    }

    if (booking.bookingStatus !== "confirmed") {
      return res.status(400).json({
        success: false,
        message: "Ticket booking is not confirmed",
      });
    }

    if (booking.paymentStatus !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Payment is not verified. Ticket is invalid.",
      });
    }

    if (booking.isScanned) {
      return res.status(409).json({
        success: false,
        message: "Ticket has already been scanned",
        scannedAt: booking.scannedAt,
      });
    }

    // ATOMIC UPDATE - PREVENT DUPLICATE SCANS
    const scannedBooking = await Booking.findOneAndUpdate(
      {
        _id: booking._id,
        bookingStatus: "confirmed",
        paymentStatus: "paid",
        isScanned: false,
      },
      {
        $set: {
          isScanned: true,
          scannedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!scannedBooking) {
      return res.status(409).json({
        success: false,
        message: "Ticket has already been scanned or is no longer valid",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Ticket verified successfully. Entry allowed.",
      ticket: {
        bookingId: scannedBooking.bookingId,
        event: booking.event.title,
        venue: booking.event.venue,
        attendee: booking.user.fullName,
        ticketQuantity: scannedBooking.ticketQuantity,
        scannedAt: scannedBooking.scannedAt,
        isScanned: scannedBooking.isScanned,
      },
    });
  } catch (error) {
    console.error("Verify Ticket Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify ticket",
    });
  }
};

 // GET ALL BOOKINGS (ADMIN)
export const getAllBookingsAdmin = async (req, res) => {
  try {
    const {
      search = "",
      paymentStatus = "",
      bookingStatus = "",
      eventId = "",
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    // Payment status filter
    if (paymentStatus) {
      if (!["pending", "paid", "failed", "refunded"].includes(paymentStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status",
        });
      }
      filter.paymentStatus = paymentStatus;
    }

    // Booking status filter
    if (bookingStatus) {
      if (!["pending", "confirmed", "cancelled"].includes(bookingStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking status",
        });
      }
      filter.bookingStatus = bookingStatus;
    }

    // Event filter
    if (eventId) {
      if (!mongoose.isValidObjectId(eventId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid event ID",
        });
      }
      filter.event = eventId;
    }

    // Search by booking ID
    if (search.trim()) {
      filter.bookingId = {
        $regex: search.trim(),
        $options: "i",
      };
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(50, Math.max(1, Number(limit) || 10));
    const skip = (pageNumber - 1) * limitNumber;

    const [bookings, totalBookings] = await Promise.all([
      Booking.find(filter)
        .populate("user", "fullName email")
        .populate("event", "title category venue city startDate")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),

      Booking.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      totalBookings,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalBookings / limitNumber),
      bookings,
    });
  } catch (error) {
    console.error("Admin Get All Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch all bookings",
    });
  }
};
