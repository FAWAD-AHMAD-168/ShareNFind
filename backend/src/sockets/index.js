import { Server } from "socket.io";
import logger from "../config/logger.js";

export const initializeSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URLS?.split(",").map((origin) => origin.trim()),
      methods: ["GET", "POST", "PUT", "DELETE"],
      credentials: true,
    },
  });

  logger.info("Socket.IO initialized successfully");

  io.on("connection", (socket) => {
    logger.info({ socketId: socket.id }, "User connected");

    // Welcome message
    socket.emit("server:welcome", {
      message: "Connected to ShareNFind Socket Server",
      socketId: socket.id,
    });

    // Test event
    socket.on("client:ping", (payload) => {
      logger.debug({ socketId: socket.id }, "Received client ping event");

      socket.emit("server:pong", {
        message: "Pong from ShareNFind Backend",
        receivedPayload: payload ?? null,
        timestamp: new Date().toISOString(),
      });
    });

    // When a client disconnects
    socket.on("disconnect", (reason) => {
      logger.info(
        {
          socketId: socket.id,
          reason,
        },
        "User disconnected",
      );
    });
  });

  return io;
};
