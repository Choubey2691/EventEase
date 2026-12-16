import User from "../models/User.js";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Event from "../models/Event.js";
import QRCode from "qrcode";

// GET ALL PENDING UPI PAYMENTS
export const getPendingPayments = async (req, res) => {
  try {
    const bookings = await Booking.find({
      paymentSubmissionStatus: "pending",
      paymentStatus: "pending",
      bookingStatus: "pending",
    })
      .populate("user", "fullName email")
      .populate("event", "title startDate venue city ticketPrice")
      .sort({ paymentSubmittedAt: 1 });

    return res.status(200).json({
      success: true,
      totalPendingPayments: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get Pending Payments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch pending payments",
    });
  }
};

// APPROVE UPI PAYMENT
export const approvePayment = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { bookingId } = req.params;
    const { note = "" } = req.body;

    const booking = await Booking.findOne({
      bookingId,
      paymentSubmissionStatus: "pending",
      paymentStatus: "pending",
      bookingStatus: "pending",
    }).session(session);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Pending payment booking not found",
      });
    }

    if (!booking.upiTransactionId) {
      return res.status(400).json({
        success: false,
        message: "UPI transaction ID is missing",
      });
    }

    // Generate QR ticket before changing booking status
    const qrData = JSON.stringify({
      bookingId: booking.bookingId,
      eventId: booking.event.toString(),
      userId: booking.user.toString(),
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

    let approvedBooking = null;
    let capacityUnavailable = false;

    await session.withTransaction(async () => {
      // Reserve tickets only if enough tickets are available
      const event = await Event.findOneAndUpdate(
        {
          _id: booking.event,
          status: "published",
          availableTickets: { $gte: booking.ticketQuantity },
        },
        {
          $inc: {
            availableTickets: -booking.ticketQuantity,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!event) {
        capacityUnavailable = true;
        throw new Error("EVENT_CAPACITY_UNAVAILABLE");
      }

      // Conditional update prevents duplicate approval
      approvedBooking = await Booking.findOneAndUpdate(
        {
          _id: booking._id,
          paymentSubmissionStatus: "pending",
          paymentStatus: "pending",
          bookingStatus: "pending",
        },
        {
          $set: {
            paymentStatus: "paid",
            paymentSubmissionStatus: "approved",
            paymentReviewedAt: new Date(),
            paymentReviewedBy: req.user._id,
            paymentReviewNote: String(note).trim(),
            bookingStatus: "confirmed",
            qrCode,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!approvedBooking) {
        throw new Error("BOOKING_ALREADY_PROCESSED");
      }
    });

    return res.status(200).json({
      success: true,
      message: "Payment approved and booking confirmed",
      booking: {
        bookingId: approvedBooking.bookingId,
        paymentStatus: approvedBooking.paymentStatus,
        paymentSubmissionStatus:
          approvedBooking.paymentSubmissionStatus,
        bookingStatus: approvedBooking.bookingStatus,
        qrCode: approvedBooking.qrCode,
      },
    });
  } catch (error) {
    console.error("Approve Payment Error:", error);

    if (error.message === "EVENT_CAPACITY_UNAVAILABLE") {
      return res.status(409).json({
        success: false,
        message:
          "Event is not published or does not have enough available tickets",
      });
    }

    if (error.message === "BOOKING_ALREADY_PROCESSED") {
      return res.status(409).json({
        success: false,
        message: "This booking has already been processed",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to approve payment",
    });
  } finally {
    await session.endSession();
  }
};

// REJECT UPI PAYMENT
export const rejectPayment = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { note = "Payment could not be verified" } = req.body;

    const booking = await Booking.findOneAndUpdate(
      {
        bookingId,
        paymentSubmissionStatus: "pending",
        paymentStatus: "pending",
        bookingStatus: "pending",
      },
      {
        $set: {
          paymentSubmissionStatus: "rejected",
          paymentStatus: "failed",
          paymentReviewedAt: new Date(),
          paymentReviewedBy: req.user._id,
          paymentReviewNote: String(note).trim(),
        },
      },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Pending payment booking not found or already processed",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment submission rejected",
      booking: {
        bookingId: booking.bookingId,
        paymentStatus: booking.paymentStatus,
        paymentSubmissionStatus: booking.paymentSubmissionStatus,
        bookingStatus: booking.bookingStatus,
        paymentReviewNote: booking.paymentReviewNote,
      },
    });
  } catch (error) {
    console.error("Reject Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reject payment",
    });
  }
};

// GET ADMIN DASHBOARD STATISTICS
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalOrganizers,
      totalEvents,
      publishedEvents,
      totalBookings,
      confirmedBookings,
      revenueResult,
      recentBookings,
      eventWiseStats,
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),

      User.countDocuments({ role: "organizer" }),

      Event.countDocuments(),

      Event.countDocuments({ status: "published" }),

      Booking.countDocuments(),

      Booking.countDocuments({
        bookingStatus: "confirmed",
        paymentStatus: "paid",
      }),

      Booking.aggregate([
        {
          $match: {
            bookingStatus: "confirmed",
            paymentStatus: "paid",
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" },
          },
        },
      ]),

      Booking.find()
        .populate("user", "fullName email")
        .populate("event", "title category city")
        .sort({ createdAt: -1 })
        .limit(5),

      Booking.aggregate([
        {
          $match: {
            bookingStatus: "confirmed",
            paymentStatus: "paid",
          },
        },
        {
          $group: {
            _id: "$event",
            totalBookings: { $sum: 1 },
            totalTicketsSold: { $sum: "$ticketQuantity" },
            revenue: { $sum: "$totalAmount" },
          },
        },
        {
          $sort: { totalBookings: -1 },
        },
        {
          $limit: 5,
        },
        {
          $lookup: {
            from: "events",
            localField: "_id",
            foreignField: "_id",
            as: "event",
          },
        },
        {
          $unwind: "$event",
        },
        {
          $project: {
            _id: 0,
            eventId: "$event._id",
            eventTitle: "$event.title",
            totalBookings: 1,
            totalTicketsSold: 1,
            revenue: 1,
          },
        },
      ]),
    ]);

    const totalRevenue =
      revenueResult.length > 0
        ? revenueResult[0].totalRevenue
        : 0;

    return res.status(200).json({
      success: true,
      dashboard: {
        totalUsers,
        totalOrganizers,
        totalEvents,
        publishedEvents,
        totalBookings,
        confirmedBookings,
        totalRevenue,
        recentBookings,
        eventWiseStats,
      },
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics",
    });
  }
};
