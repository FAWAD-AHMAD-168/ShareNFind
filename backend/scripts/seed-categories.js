// scripts/seed-categories.js
// Adds the default categories and skips any that already exist (matched by slug).
// Run from the backend folder:  npm run seed:categories
//
// Every category needs an image. Put one image per category in
//   scripts/seed-assets/categories/
// named after its slug, e.g. books-and-notes.jpg, electronics.png, lab-equipment.webp
// (jpg, jpeg, png, webp or avif). Categories without an image are skipped with a warning.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import cloudinary from "../src/config/cloudinary.js";
import Category from "../src/models/category.model.js";
import User from "../src/models/user.model.js";
import slugify from "../src/utils/format/slugify.js";

const DEFAULT_CATEGORIES = [
  "Books & Notes",
  "Electronics",
  "Calculators",
  "Lab Equipment",
  "Stationery",
  "Engineering & Drawing Tools",
  "Sports & Fitness",
  "Hostel Essentials",
];

const ASSETS_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "seed-assets",
  "categories",
);
const EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".avif"];

const findImage = (slug) => {
  for (const ext of EXTENSIONS) {
    const file = path.join(ASSETS_DIR, `${slug}${ext}`);
    if (fs.existsSync(file)) return file;
  }
  return null;
};

const run = async () => {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set in .env");

  // If your config/db.js passes a dbName, set DB_NAME in .env to the same value
  await mongoose.connect(
    process.env.MONGODB_URI,
    process.env.DB_NAME ? { dbName: process.env.DB_NAME } : {},
  );

  const admin = await User.findOne({ role: "ADMIN" });
  if (!admin) console.warn("[seed-categories] No admin found; createdBy will be empty. Run seed:admin first.");

  let created = 0;
  let skipped = 0;
  let missingImage = 0;

  for (const name of DEFAULT_CATEGORIES) {
    const slug = slugify(name);

    if (await Category.exists({ slug })) {
      console.log(`  skip     ${name} (already exists)`);
      skipped++;
      continue;
    }

    const imagePath = findImage(slug);
    if (!imagePath) {
      console.warn(`  missing  ${name}: add scripts/seed-assets/categories/${slug}.jpg (or .png/.webp)`);
      missingImage++;
      continue;
    }

    // Upload directly (not uploadOnCloudinary), because that helper deletes the local file
    const uploaded = await cloudinary.uploader.upload(imagePath, {
      resource_type: "image",
      folder: "sharenfind/categories",
    });

    try {
      await Category.create({
        name,
        slug,
        image: { url: uploaded.secure_url, publicId: uploaded.public_id },
        createdBy: admin?._id,
        updatedBy: admin?._id,
      });
      console.log(`  created  ${name}`);
      created++;
    } catch (err) {
      await cloudinary.uploader.destroy(uploaded.public_id).catch(() => {});
      throw err;
    }
  }

  console.log(
    `\n[seed-categories] Done: ${created} created, ${skipped} already existed, ${missingImage} skipped (no image).\n`,
  );
};

run()
  .catch((err) => {
    console.error("\n[seed-categories] Failed:", err.message, "\n");
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
