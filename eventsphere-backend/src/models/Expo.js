const mongoose = require("mongoose");
const expoSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  location: { type: String, required: true, trim: true, maxlength: 300 },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  category: { type: String, required: true, trim: true, maxlength: 100 },
  bannerImage: { type: String, default: "" },
  status: { type: String, enum: ["draft", "published", "cancelled", "completed"], default: "draft" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true, versionKey: false });
expoSchema.index({ status: 1, startDate: 1 });
expoSchema.index({ title: "text", description: "text", location: "text" });
module.exports = mongoose.model("Expo", expoSchema);
