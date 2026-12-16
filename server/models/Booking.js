
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },

    ticketQuantity: {
      type: Number,
      required: true,
      min: 1,
    },

    ticketPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },

    paymentMethod: {
      type: String,
      enum: ["razorpay", "upi", "free"],
      default: "upi",
    },

    paymentId: {
      type: String,
      default: "",
    },

    orderId: {
      type: String,
      default: "",
    },

    // PhonePe UPI payment details
    upiTransactionId: {
      type: String,
      default: "",
      trim: true,
    },

    paymentSubmissionStatus: {
      type: String,
      enum: ["not_submitted", "pending", "approved", "rejected"],
      default: "not_submitted",
    },

    paymentSubmittedAt: {
      type: Date,
      default: null,
    },

    paymentReviewedAt: {
      type: Date,
      default: null,
    },

    paymentReviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    paymentReviewNote: {
      type: String,
      default: "",
      trim: true,
    },

    bookingStatus: {
      type: String,
      enum: ["confirmed", "cancelled", "pending"],
      default: "pending",
    },

    qrCode: {
      type: String,
      default: "",
    },

    isScanned: {
      type: Boolean,
      default: false,
    },

    scannedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ event: 1, bookingStatus: 1 });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
