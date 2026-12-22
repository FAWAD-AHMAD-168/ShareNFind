import multer from "multer";
import ApiError from "../utils/http/api-error.js";
import { generateUid } from "../utils/format/id.js";

const UPLOADS_DIR = process.env.UPLOADS_DIR || "src/uploads/";

const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

export const MAX_IMAGE_SIZE_MB = 4;

const fileFilter = (req, file, cb) => {
  if (ALLOWED_IMAGE_TYPES[file.mimetype]) return cb(null, true);

  cb(
    new ApiError(400, "Only JPG, PNG, WEBP or AVIF images are allowed.", [
      { field: file.fieldname, code: "INVALID_FILE_TYPE" },
    ]),
  );
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) =>
    cb(null, `${file.fieldname}-${Date.now()}-${generateUid()}${ALLOWED_IMAGE_TYPES[file.mimetype]}`),
});

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024,
    files: 4,
  },
});

export default upload;
