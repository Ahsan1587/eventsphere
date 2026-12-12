const mongoose = require("mongoose");
const sessionSchema = new mongoose.Schema({
  expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, default: "", trim: true, maxlength: 3000 },
  type: { type: String, enum: ["session", "workshop"], required: true },
  speaker: { type: mongoose.Schema.Types.ObjectId, ref: "Speaker", default: null },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  capacity: { type: Number, required: true, min: 1 },
  location: { type: String, default: "", trim: true, maxlength: 200 },
  status: { type: String, enum: ["scheduled", "cancelled", "completed"], default: "scheduled" },
}, { timestamps: true, versionKey: false });
sessionSchema.index({ expo: 1, startTime: 1 });
module.exports = mongoose.model("Session", sessionSchema);
