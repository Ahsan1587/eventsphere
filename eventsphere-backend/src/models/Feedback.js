const mongoose = require("mongoose");
const s = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["feedback", "issue"], required: true },
    subject: { type: String, required: true, trim: true, maxlength: 150 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    rating: { type: Number, min: 1, max: 5, default: null },
    status: {
      type: String,
      enum: ["open", "in_review", "resolved", "closed"],
      default: "open",
    },
    adminResponse: { type: String, trim: true, maxlength: 2000, default: "" },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);
s.index({ expo: 1, status: 1, createdAt: -1 });
s.index({ user: 1, createdAt: -1 });
s.index({ expo: 1, user: 1 }, { unique: true });
module.exports = mongoose.model("Feedback", s);
