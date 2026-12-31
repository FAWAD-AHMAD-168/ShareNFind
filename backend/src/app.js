import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import { verificationRoutes, adminVerificationRoutes } from "./routes/verification.routes.js";
import { categoryRoutes, adminCategoryRoutes } from "./routes/category.routes.js";
import { itemRoutes, adminItemRoutes } from "./routes/item.routes.js";

import { notFound, errorHandler } from "./middlewares/error.handler.js";

export const createApp = () => {
  const app = express();

  app.set("trust proxy", 1);

  const allowedOrigins = (process.env.CLIENT_URLS ?? "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      credentials: true,
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

  app.get("/", (req, res) => {
    res.send({ success: true, message: "Welcome to ShareNFind Backend API" });
  });

  // Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/verification", verificationRoutes);
  app.use("/api/admin/verifications", adminVerificationRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/admin/categories", adminCategoryRoutes);
  app.use("/api/items", itemRoutes);
  app.use("/api/admin/items", adminItemRoutes);
  app.use(notFound);
  app.use(errorHandler);

  return app;
};
