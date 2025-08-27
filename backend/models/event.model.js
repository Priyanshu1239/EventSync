// models/Event.js
import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  websiteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Website", // if you have a Website model
    required: true,
  },
  eventType: {
    type: String,
    enum: ["signup", "purchase", "page_view", "custom"],
    required: true,
  },
  message: {
    type: String,
    required: true,
    trim: true,
  },
  ipAddress: String, // to track geo-location later
  userAgent: String, // browser/device info
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Event", eventSchema);
