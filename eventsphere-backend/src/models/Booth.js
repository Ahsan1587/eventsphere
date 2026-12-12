const mongoose = require("mongoose");
const boothSchema = new mongoose.Schema({
  expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
  boothNumber: { type: String, required: true, trim: true, maxlength: 50 },
  size: { type: String, enum: ["small", "medium", "large"], required: true },
  location: { type: String, required: true, trim: true, maxlength: 200 },
  price: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ["available", "reserved"], default: "available" },
  exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  application: { type: mongoose.Schema.Types.ObjectId, ref: "Application", default: null },
}, { timestamps: true, versionKey: false });
boothSchema.index({ expo: 1, boothNumber: 1 }, { unique: true });
boothSchema.index({ expo: 1, status: 1 });
module.exports = mongoose.model("Booth", boothSchema);
