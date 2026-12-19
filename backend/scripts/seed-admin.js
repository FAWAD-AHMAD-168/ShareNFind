import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/user.model.js";
import { AUTH } from "../src/config/auth-config.js";

const fail = (message) => {
  console.error(`\n[seed-admin] ${message}\n`);
  process.exit(1);
};

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const fullName = process.env.ADMIN_FULL_NAME?.trim() || "ShareNFind Admin";

if (!process.env.MONGODB_URI) fail("MONGODB_URI is not set in .env");
if (!email) fail("ADMIN_EMAIL is not set in .env");
if (!/^[^\s@]+@uog\.edu\.pk$/.test(email)) fail("ADMIN_EMAIL must be an @uog.edu.pk address");
if (!password) fail("ADMIN_PASSWORD is not set in .env");
if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
  fail("ADMIN_PASSWORD must be at least 8 characters with a letter and a number");
}

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  const existing = await User.findOne({ email });

  if (existing) {
    existing.role = "ADMIN";
    existing.emailVerified = true;
    existing.emailVerifiedAt ??= new Date();
    existing.identityStatus = "APPROVED";
    existing.accountStatus = "ACTIVE";
    if (!existing.profile?.fullName) existing.profile.fullName = fullName;
    await existing.save();
    console.log(`\n[seed-admin] Existing user ${email} is now an ADMIN (password unchanged).\n`);
  } else {
    await User.create({
      email,
      password: await bcrypt.hash(password, AUTH.BCRYPT_ROUNDS),
      affiliation: "EMPLOYEE",
      role: "ADMIN",
      emailVerified: true,
      emailVerifiedAt: new Date(),
      identityStatus: "APPROVED",
      accountStatus: "ACTIVE",
      profile: { fullName },
    });
    console.log(`\n[seed-admin] Admin created: ${email}\n`);
  }
};

run()
  .catch((err) => {
    console.error("\n[seed-admin] Failed:", err.message, "\n");
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
