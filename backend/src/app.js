import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";

export const createApp = () => {
  const app = express();
  app.use(
    cors({
      origin: process.env.CLIENT_URLS?.split(","),
      methods: ["GET", "POST", "PUT", "DELETE"],
      credentials: true,
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: "2mb" }));

  app.use(
    express.urlencoded({
      extended: true,
    }),
  );

  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
  app.get("/", (req, res) => {
    res.send({
      success: true,
      message: "Welcome to ShareNFind Backend API",
    });
  });

  // Global Error Handling Middleware

  app.use((err, req, res, next) => {
    const statusCode = err.statusCode || err.status || 500;

    logger.error(
      {
        err,
        method: req.method,
        url: req.originalUrl,
        statusCode,
      },
      "Request error occurred",
    );

    res.status(statusCode).json({
      success: false,
      message:
        statusCode >= 500 && process.env.NODE_ENV === "production"
          ? "Internal Server Error"
          : err.message || "Something went wrong",

      ...(process.env.NODE_ENV === "development" && {
        stack: err.stack,
      }),
    });
  });

  return app;
};
