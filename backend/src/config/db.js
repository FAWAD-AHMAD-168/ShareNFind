
import mongoose from "mongoose";
import logger from "./logger.js";

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error("MONGODB_URI is missing in .env file");
    }

    await mongoose.connect(mongoURI);

    logger.info(
      {
        host: mongoose.connection.host,
        database: mongoose.connection.name,
      },
      "MongoDB connected successfully"
    );

  } catch (error) {
    logger.error(
      { err: error },
      "MongoDB connection failed"
    );

    throw error;
  }
};

export default connectDB;
