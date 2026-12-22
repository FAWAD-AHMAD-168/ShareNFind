import cloudinary from "../config/cloudinary.js";
import logger from "../config/logger.js";
import fs from "fs";

const uploadOnCloudinary = async (localFilePath, subFolder = "") => {
  try {
    if (!localFilePath) return null;

    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
      folder: subFolder ? `sharenfind/${subFolder}` : "sharenfind",
    });

    logger.info(
      {
        secureUrl: response.secure_url,
        publicId: response.public_id,
        folder: response.folder,
      },
      "File uploaded to Cloudinary successfully",
    );

    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }

    return response;
  } catch (error) {
    if (localFilePath && fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }

    logger.error({ err: error }, "Error uploading file to Cloudinary");

    return null;
  }
};

const deleteFromCloudinary = async (publicId) => {
  try {
    const response = await cloudinary.uploader.destroy(publicId);

    logger.info(
      {
        publicId,
        result: response.result,
      },
      "Cloudinary file deletion completed",
    );

    return response;
  } catch (error) {
    logger.error(
      {
        err: error,
        publicId,
      },
      "Error deleting file from Cloudinary",
    );

    return null;
  }
};

export { uploadOnCloudinary, deleteFromCloudinary };
