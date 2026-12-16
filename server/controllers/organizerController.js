
import User from "../models/User.js";
import Counter from "../models/Counter.js";

// USER: SUBMIT ORGANIZER REQUEST
export const requestOrganizer = async (req, res) => {
  try {
    const { message = "" } = req.body;

    if (req.user.role !== "user") {
      return res.status(403).json({
        success: false,
        message: "Only normal users can request organizer access",
      });
    }

    if (!req.user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    if (message.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 500 characters",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.organizerRequestStatus === "pending") {
      return res.status(409).json({
        success: false,
        message: "Your organizer request is already pending",
      });
    }

    if (user.organizerRequestStatus === "approved") {
      return res.status(409).json({
        success: false,
        message: "You are already an approved organizer",
      });
    }

    user.organizerRequestStatus = "pending";
    user.organizerRequestMessage = String(message).trim();

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Organizer request submitted successfully",
      requestStatus: user.organizerRequestStatus,
    });
  } catch (error) {
    console.error("Organizer Request Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit organizer request",
    });
  }
};


// ADMIN: GET PENDING ORGANIZER REQUESTS
export const getPendingOrganizerRequests = async (req, res) => {
  try {
    const requests = await User.find({
      role: "user",
      organizerRequestStatus: "pending",
    })
      .select("fullName email organizerRequestMessage createdAt")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      totalRequests: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get Organizer Requests Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch organizer requests",
    });
  }
};


// ADMIN: APPROVE ORGANIZER REQUEST
export const approveOrganizerRequest = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findOne({
      _id: userId,
      role: "user",
      organizerRequestStatus: "pending",
      isActive: true,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Pending organizer request not found or account is inactive",
      });
    }

    // Generate next unique sequential Organizer ID
    const year = new Date().getFullYear();

    const counter = await Counter.findOneAndUpdate(
      { _id: `organizer-${year}` },
      { $inc: { sequence: 1 } },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    const organizerId = `ORG-${year}-${String(counter.sequence).padStart(4, "0")}`;

    // Conditional update prevents duplicate approval
    const approvedUser = await User.findOneAndUpdate(
      {
        _id: userId,
        role: "user",
        organizerRequestStatus: "pending",
        isActive: true,
      },
      {
        $set: {
          role: "organizer",
          organizerId,
          organizerRequestStatus: "approved",
          organizerReviewedAt: new Date(),
          organizerReviewedBy: req.user._id,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("fullName email role organizerId organizerRequestStatus");

    if (!approvedUser) {
      return res.status(409).json({
        success: false,
        message: "This organizer request has already been processed",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Organizer approved successfully",
      organizer: approvedUser,
    });
  } catch (error) {
    console.error("Approve Organizer Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to approve organizer request",
    });
  }
};


// ADMIN: REJECT ORGANIZER REQUEST
export const rejectOrganizerRequest = async (req, res) => {
  try {
    const { userId } = req.params;

    const rejectedUser = await User.findOneAndUpdate(
      {
        _id: userId,
        role: "user",
        organizerRequestStatus: "pending",
      },
      {
        $set: {
          organizerRequestStatus: "rejected",
          organizerReviewedAt: new Date(),
          organizerReviewedBy: req.user._id,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("fullName email organizerRequestStatus");

    if (!rejectedUser) {
      return res.status(404).json({
        success: false,
        message: "Pending organizer request not found or already processed",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Organizer request rejected",
      user: rejectedUser,
    });
  } catch (error) {
    console.error("Reject Organizer Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reject organizer request",
    });
  }
};
