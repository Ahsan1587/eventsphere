const mongoose = require("mongoose");
const s = new mongoose.Schema({
  expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
  booth: { type: mongoose.Schema.Types.ObjectId, ref: "Booth", required: true },
  exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 150 },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  designation: { type: String, trim: true, maxlength: 100, default: "" },
  isActive: { type: Boolean, default: true },
}, { timestamps: true, versionKey: false });
s.index({ booth: 1, isActive: 1 });
s.index({ exhibitor: 1, expo: 1 });
module.exports = mongoose.model("BoothStaff", s);
