const isValidEmail = (email) => {
  if (typeof email !== "string") return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};
const isValidPassword = (password) => typeof password === "string" && password.length >= 8;
const isValidPhone = (phone) => typeof phone === "string" && phone.trim().length >= 7 && phone.trim().length <= 20;
const escapeRegex = (s) => s.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const canManageExpo = (user, expo) => {
  if (!user || !expo) return false;
  if (user.role === "admin") return true;
  if (user.role === "organizer" && expo.createdBy.toString() === user._id.toString()) return true;
  return false;
};
module.exports = { isValidEmail, isValidPassword, isValidPhone, escapeRegex, canManageExpo };
