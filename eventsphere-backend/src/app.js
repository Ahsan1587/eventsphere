const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const sendResponse = require("./utils/sendResponse");
const { notFound, globalError } = require("./middleware/errorHandler");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/expos", require("./routes/expoRoutes"));
app.use("/api/applications", require("./routes/applicationRoutes"));
app.use("/api/registrations", require("./routes/registrationRoutes"));
app.use("/api/booths", require("./routes/boothRoutes"));
app.use("/api/speakers", require("./routes/speakerRoutes"));
app.use("/api/sessions", require("./routes/sessionRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/exhibitors", require("./routes/exhibitorRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/feedback", require("./routes/feedbackRoutes"));
app.use("/api/appointments", require("./routes/appointmentRoutes"));

app.get("/", (req, res) => sendResponse(res, 200, "EventSphere Management API Running"));
app.get("/api/health", (req, res) => sendResponse(res, 200, "Server is healthy", {
  database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
}));

app.use(notFound);
app.use(globalError);
module.exports = app;
