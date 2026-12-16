
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },

    profileImage: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: ["user", "organizer", "admin"],
      default: "user",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    organizerId: {
  type: String,
  unique: true,
  sparse: true,
  default: undefined,
},

organizerRequestStatus: {
  type: String,
  enum: ["none", "pending", "approved", "rejected"],
  default: "none",
},

organizerRequestMessage: {
  type: String,
  default: "",
  maxlength: 500,
},

organizerReviewedAt: {
  type: Date,
  default: undefined,
},

organizerReviewedBy: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  default: undefined,
},

    // Password Reset Fields
    resetPasswordToken: {
      type: String,
      default: undefined,
      select: false,
    },

    resetPasswordExpires: {
      type: Date,
      default: undefined,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;
