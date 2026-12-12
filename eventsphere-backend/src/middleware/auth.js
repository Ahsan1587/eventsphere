const jwt = require("jsonwebtoken");
const User = require("../models/User");
const sendResponse = require("../utils/sendResponse");

const protect = async (req, res, next) => {
  try {
    let token = req.headers.authorization;
    if (!token || !token.startsWith("Bearer ")) return sendResponse(res, 401, "Not authorized, token missing");
    token = token.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) return sendResponse(res, 401, "User not found or inactive");
    req.user = user;
    next();
  } catch (e) {
    return sendResponse(res, 401, "Invalid or expired token");
  }
};

const optionalProtect = async (req, res, next) => {
  try {
    let token = req.headers.authorization;
    if (token && token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user && user.isActive) req.user = user;
    }
  } catch (e) {}
  next();
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return sendResponse(res, 403, "You are not allowed to perform this action");
  next();
};

module.exports = { protect, optionalProtect, authorize };
