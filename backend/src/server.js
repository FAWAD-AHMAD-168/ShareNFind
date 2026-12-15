import "dotenv/config";

import { createServer } from "node:http";

import { createApp } from "./app.js";

import connectDB from "./config/db.js";

import { initializeSocket } from "./sockets/index.js";

import logger from "./config/logger.js";

const app = createApp();

const httpServer = createServer(app);

const io = initializeSocket(httpServer);

app.set("io", io);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    httpServer.listen(PORT, () => {
      logger.info(
        {
          port: PORT,
          environment: process.env.NODE_ENV,
        },
        "ShareNFind server started successfully",
      );
    });
  } catch (error) {
    logger.fatal({ err: error }, "ShareNFind server startup failed");

    process.exit(1);
  }
};

startServer();
