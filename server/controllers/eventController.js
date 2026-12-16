
import Event from "../models/Event.js";

// GET ALL PUBLISHED EVENTS (PUBLIC)
export const getAllEvents = async (req, res) => {
  try {
    const { category, city, search } = req.query;

    const filter = {
      status: "published",
    };

    if (category && category !== "All") {
      filter.category = category;
    }

    if (city) {
      filter.city = { $regex: city, $options: "i" };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { venue: { $regex: search, $options: "i" } },
      ];
    }

    const events = await Event.find(filter)
      .populate("organizer", "fullName email")
      .sort({ startDate: 1 });

    return res.status(200).json({
      success: true,
      totalEvents: events.length,
      events,
    });
  } catch (error) {
    console.error("Get All Events Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch events",
    });
  }
};


// GET ORGANIZER'S EVENTS
export const getOrganizerEvents = async (req, res) => {
  try {
    const filter =
      req.user.role === "admin"
        ? {}
        : { organizer: req.user._id };

    const events = await Event.find(filter)
      .populate("organizer", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalEvents: events.length,
      events,
    });
  } catch (error) {
    console.error("Get Organizer Events Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch organizer events",
    });
  }
};


// CREATE EVENT
export const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      venue,
      address,
      city,
      startDate,
      endDate,
      ticketPrice,
      totalTickets,
      bannerImage,
    } = req.body;

    const price = Number(ticketPrice);
    const total = Number(totalTickets);

    if (
      !title ||
      !description ||
      !category ||
      !venue ||
      !address ||
      !city ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required event details",
      });
    }

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket price",
      });
    }

    if (!Number.isInteger(total) || total < 1) {
      return res.status(400).json({
        success: false,
        message: "Total tickets must be a positive integer",
      });
    }

    const event = await Event.create({
      title,
      description,
      category,
      venue,
      address,
      city,
      startDate,
      endDate,
      ticketPrice: price,
      totalTickets: total,
      availableTickets: total,
      bannerImage: bannerImage || "",
      organizer: req.user._id,
      status: "draft",
    });

    return res.status(201).json({
      success: true,
      message: "Event created successfully as draft",
      event,
    });
  } catch (error) {
    console.error("Create Event Error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create event",
    });
  }
};


// PUBLISH EVENT
export const publishEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (
      event.organizer.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to publish this event",
      });
    }

    if (event.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled events cannot be published",
      });
    }

    event.status = "published";
    await event.save();

    return res.status(200).json({
      success: true,
      message: "Event published successfully",
      event,
    });
  } catch (error) {
    console.error("Publish Event Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to publish event",
    });
  }
};


// UPDATE EVENT
export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (
      event.organizer.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this event",
      });
    }

    if (event.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled events cannot be updated",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "venue",
      "address",
      "city",
      "startDate",
      "endDate",
      "bannerImage",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    });

    if (req.body.ticketPrice !== undefined) {
      const price = Number(req.body.ticketPrice);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: "Ticket price must be zero or greater",
        });
      }

      event.ticketPrice = price;
    }

    if (req.body.totalTickets !== undefined) {
      const newTotalTickets = Number(req.body.totalTickets);

      if (
        !Number.isInteger(newTotalTickets) ||
        newTotalTickets < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Total tickets must be a positive integer",
        });
      }

      const soldTickets =
        Number(event.totalTickets) - Number(event.availableTickets);

      if (newTotalTickets < soldTickets) {
        return res.status(400).json({
          success: false,
          message: `Total tickets cannot be less than ${soldTickets} already sold or reserved tickets`,
        });
      }

      event.totalTickets = newTotalTickets;
      event.availableTickets = newTotalTickets - soldTickets;
    }

    await event.save();

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    console.error("Update Event Error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID or field value",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update event",
    });
  }
};


// CANCEL EVENT (SOFT DELETE)
export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (
      event.organizer.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this event",
      });
    }

    if (event.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Event is already cancelled",
      });
    }

    event.status = "cancelled";
    await event.save();

    return res.status(200).json({
      success: true,
      message: "Event cancelled successfully",
      event,
    });
  } catch (error) {
    console.error("Cancel Event Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to cancel event",
    });
  }
};


// GET ALL EVENTS (ADMIN)
export const getAllEventsAdmin = async (req, res) => {
  try {
    const events = await Event.find({})
      .populate("organizer", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalEvents: events.length,
      events,
    });
  } catch (error) {
    console.error("Get All Events Admin Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch all events",
    });
  }
};
