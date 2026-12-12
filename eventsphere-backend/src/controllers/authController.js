const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const sendResponse = require("../utils/sendResponse");
const { isValidEmail, isValidPassword } = require("../utils/helpers");
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const userResponse = (u) => ({ id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role, isActive: u.isActive });

const register = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body || {};
    if (typeof name !== "string" || name.trim().length < 2) return sendResponse(res, 400, "Valid name is required");
    if (!isValidEmail(email)) return sendResponse(res, 400, "Valid email is required");
    if (!isValidPassword(password)) return sendResponse(res, 400, "Password must be at least 8 characters");
    if (!["admin", "organizer", "exhibitor", "attendee"].includes(role)) return sendResponse(res, 400, "Valid role is required");
    if (role === "admin") return sendResponse(res, 403, "Admin cannot register from here");
    const exists = await User.findOne({ email: email.trim().toLowerCase() });
    if (exists) return sendResponse(res, 409, "Email already registered");
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), password: hashed, phone: phone ? String(phone).trim() : "", role });
    return sendResponse(res, 201, "Registered successfully", { user: userResponse(user), token: generateToken(user._id) });
  } catch (e) { if (e.code === 11000) return sendResponse(res, 409, "Email already registered"); return sendResponse(res, 500, "Registration failed"); }
};
const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!isValidEmail(email) || typeof password !== "string" || !password) return sendResponse(res, 400, "Email and password are required");
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user) return sendResponse(res, 401, "Invalid email or password");
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return sendResponse(res, 401, "Invalid email or password");
    if (!user.isActive) return sendResponse(res, 403, "Your account is deactivated");
    return sendResponse(res, 200, "Login successful", { user: userResponse(user), token: generateToken(user._id) });
  } catch (e) { return sendResponse(res, 500, "Login failed"); }
};
const getMe = async (req, res) => sendResponse(res, 200, "Profile fetched", { user: userResponse(req.user) });
const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body || {};
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2) return sendResponse(res, 400, "Invalid name");
      req.user.name = name.trim();
    }
    if (phone !== undefined) {
      if (typeof phone !== "string") return sendResponse(res, 400, "Invalid phone");
      req.user.phone = phone.trim();
    }
    await req.user.save();
    return sendResponse(res, 200, "Profile updated successfully", { user: userResponse(req.user) });
  } catch (e) { return sendResponse(res, 500, "Profile update failed"); }
};
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body || {};
    if (typeof oldPassword !== "string" || !oldPassword) return sendResponse(res, 400, "Old password is required");
    if (!isValidPassword(newPassword)) return sendResponse(res, 400, "New password must be at least 8 characters");
    const user = await User.findById(req.user._id).select("+password");
    if (!user) return sendResponse(res, 404, "User not found");
    const ok = await bcrypt.compare(oldPassword, user.password);
    if (!ok) return sendResponse(res, 401, "Old password is incorrect");
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    return sendResponse(res, 200, "Password changed successfully");
  } catch (e) { return sendResponse(res, 500, "Password change failed"); }
};
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!isValidEmail(email)) return sendResponse(res, 400, "Valid email is required");
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return sendResponse(res, 200, "If this email exists, reset link has been sent");
    const resetToken = jwt.sign({ id: user._id, purpose: "reset" }, process.env.JWT_SECRET, { expiresIn: "15m" });
    user.resetToken = resetToken;
    await user.save();
    return sendResponse(res, 200, "Password reset token generated", { resetToken });
  } catch (e) { return sendResponse(res, 500, "Forgot password failed"); }
};
const resetPassword = async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body || {};
    if (typeof resetToken !== "string" || !resetToken) return sendResponse(res, 400, "Reset token is required");
    if (!isValidPassword(newPassword)) return sendResponse(res, 400, "New password must be at least 8 characters");
    let decoded;
    try { decoded = jwt.verify(resetToken, process.env.JWT_SECRET); } catch (err) { return sendResponse(res, 400, "Invalid or expired reset token"); }
    if (decoded.purpose !== "reset") return sendResponse(res, 400, "Invalid reset token");
    const user = await User.findOne({ _id: decoded.id, resetToken });
    if (!user) return sendResponse(res, 400, "Invalid or expired reset token");
    user.password = await bcrypt.hash(newPassword, 12);
    user.resetToken = undefined;
    await user.save();
    return sendResponse(res, 200, "Password reset successfully");
  } catch (e) { return sendResponse(res, 500, "Reset password failed"); }
};
module.exports = { register, login, getMe, updateProfile, changePassword, forgotPassword, resetPassword };
