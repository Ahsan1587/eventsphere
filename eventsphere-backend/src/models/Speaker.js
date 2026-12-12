const mongoose = require("mongoose");
const speakerSchema = new mongoose.Schema({
  expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  bio: { type: String, required: true, trim: true, maxlength: 2000 },
  expertise: { type: String, default: "", trim: true, maxlength: 200 },
  photo: { type: String, default: "" },
  email: { type: String, default: "", trim: true, lowercase: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true, versionKey: false });
speakerSchema.index({ expo: 1, name: 1 });
module.exports = mongoose.model("Speaker", speakerSchema);
