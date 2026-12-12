const mongoose = require("mongoose");
const s = new mongoose.Schema({
  exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  companyName: { type: String, required: true, trim: true, minlength: 2, maxlength: 150 },
  industry: { type: String, trim: true, maxlength: 100, default: "" },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  logo: { type: String, default: "" },
  contactName: { type: String, required: true, trim: true, maxlength: 100 },
  contactEmail: { type: String, required: true, trim: true, lowercase: true },
  contactPhone: { type: String, required: true, trim: true, maxlength: 30 },
  website: { type: String, default: "", trim: true, maxlength: 300 },
  productsServices: { type: [String], default: [] },
}, { timestamps: true, versionKey: false });
s.index({ companyName: 1 });
s.index({ industry: 1 });
module.exports = mongoose.model("ExhibitorProfile", s);
