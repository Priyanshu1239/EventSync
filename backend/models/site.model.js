import mongoose from "mongoose";

const siteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  domain: String,
  apiKey: { type: String, unique: true }
});

export const Site = mongoose.model("Site", siteSchema);
