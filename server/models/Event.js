
import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    // Basic event information
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true,
    },

    category: {
      type: String,
      required: [true, "Event category is required"],
      enum: [
        "Technology",
        "Music",
        "Business",
        "Education",
        "Sports",
        "Art",
        "Food",
        "Other",
      ],
    },

    // Event location
    venue: {
      type: String,
      required: [true, "Venue is required"],
      trim: true,
    },

    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
    },

    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
    },

    // Event schedule
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },

    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },

    // Ticket information
    ticketPrice: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    totalTickets: {
      type: Number,
      required: true,
      min: 1,
    },

    availableTickets: {
      type: Number,
      required: true,
      min: 0,
    },

    // Event image
    bannerImage: {
      type: String,
      default: "",
    },

    // Event organizer
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Publication status
    status: {
      type: String,
      enum: ["draft", "published", "cancelled"],
      default: "draft",
    },
  },
  {
    timestamps: true,
  }
);

// Validate event dates
eventSchema.pre("validate", function () {
  if (
    this.startDate &&
    this.endDate &&
    this.endDate < this.startDate
  ) {
    this.invalidate(
      "endDate",
      "End date cannot be before start date"
    );
  }

  if (
    this.totalTickets != null &&
    this.availableTickets != null &&
    this.availableTickets > this.totalTickets
  ) {
    this.invalidate(
      "availableTickets",
      "Available tickets cannot exceed total tickets"
    );
  }
});

const Event = mongoose.model("Event", eventSchema);

export default Event;
