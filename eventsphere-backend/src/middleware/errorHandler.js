const sendResponse = require("../utils/sendResponse");
const notFound = (req, res) => sendResponse(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
const globalError = (err, req, res, next) => {
  console.error("Global Error:", err);
  if (err.message && err.message.includes("Only")) return sendResponse(res, 400, err.message);
  return sendResponse(res, 500, "Internal server error");
};
module.exports = { notFound, globalError };
