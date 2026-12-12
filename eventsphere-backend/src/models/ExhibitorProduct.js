const mongoose = require("mongoose");
const s = new mongoose.Schema({
  exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, trim: true, maxlength: 2000, default: "" },
  category: { type: String, required: true, trim: true, maxlength: 100 },
  type: { type: String, enum: ["product", "service"], required: true },
  image: { type: String, default: "" },
  price: { type: Number, min: 0, default: null },
  isActive: { type: Boolean, default: true },
}, { timestamps: true, versionKey: false });
s.index({ exhibitor: 1, category: 1 });
s.index({ name: "text", description: "text", category: "text" });
module.exports = mongoose.model("ExhibitorProduct", s);
