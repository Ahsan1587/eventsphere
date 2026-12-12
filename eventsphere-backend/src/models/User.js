const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 150 },
  password: { type: String, required: true, select: false },
  phone: { type: String, default: "", trim: true, maxlength: 30 },
  role: { type: String, enum: ["admin", "organizer", "exhibitor", "attendee"], required: true },
  isActive: { type: Boolean, default: true },
  resetToken: { type: String, default: undefined },
}, { timestamps: true, versionKey: false });
userSchema.index({ email: 1 });
module.exports = mongoose.model("User", userSchema);
