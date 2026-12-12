require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");
const app = require("./src/app");
const connectDB = require("./src/config/db");
const { initSocket } = require("./src/socket/socket");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.MONGO_URL || !process.env.JWT_SECRET) {
    throw new Error("MONGO_URL and JWT_SECRET are required in .env");
  }
  await connectDB();
  const httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST", "PATCH", "DELETE"] },
  });
  initSocket(io);
  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
