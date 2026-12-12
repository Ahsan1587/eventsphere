const mongoose = require("mongoose");
const applicationSchema = new mongoose.Schema({
  expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
  exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  companyName: { type: String, required: true, trim: true, maxlength: 150 },
  contactName: { type: String, required: true, trim: true, maxlength: 100 },
  contactEmail: { type: String, required: true, trim: true, lowercase: true },
  contactPhone: { type: String, required: true, trim: true, maxlength: 30 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  documentName: { type: String, default: "", trim: true },
  documentUrl: { type: String, default: "" },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  adminNote: { type: String, default: "", trim: true, maxlength: 1000 },
}, { timestamps: true, versionKey: false });
applicationSchema.index({ expo: 1, exhibitor: 1 }, { unique: true });
applicationSchema.index({ expo: 1, status: 1 });
module.exports = mongoose.model("Application", applicationSchema);
