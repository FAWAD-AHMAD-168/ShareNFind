// src/services/email-service.js
// Every email the app sends is defined here. resend-email.js only delivers them.
import sendEmail from "./resend.email.js";
import logger from "../config/logger.js";

// Escape user-written text (names, rejection reasons, item titles) before putting it in HTML
const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Shared look for every email
const layout = (content) => `
  <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#222">
    <h2 style="margin:0 0 16px">ShareNFind</h2>
    ${content}
    <p style="margin-top:32px;font-size:12px;color:#888">
      This is an automated message from ShareNFind, University of Gujrat.
    </p>
  </div>`;

// For notification emails: if sending fails, log it and carry on,
// so the user's action (e.g. admin approving) still succeeds.
const sendQuietly = async (to, subject, html, text) => {
  try {
    await sendEmail(to, subject, html, text);
  } catch (err) {
    logger.warn({ err, to, subject }, "Non-critical email not sent");
  }
};

/* ---------- Critical emails: these throw on failure ---------- */

const OTP_COPY = {
  EMAIL_VERIFICATION: {
    subject: "Verify your ShareNFind email",
    intro: "Use this code to verify your university email:",
  },
  PASSWORD_RESET: {
    subject: "Reset your ShareNFind password",
    intro: "Use this code to reset your password:",
  },
};

export const sendOtpEmail = ({ to, otp, purpose, expiresInMinutes }) => {
  const copy = OTP_COPY[purpose];

  const html = layout(`
    <p>${copy.intro}</p>
    <p style="font-size:32px;font-weight:bold;letter-spacing:8px;margin:24px 0">${otp}</p>
    <p>This code expires in ${expiresInMinutes} minutes. If you did not request it, you can ignore this email.</p>
  `);

  const text = `${copy.intro} ${otp}\nThis code expires in ${expiresInMinutes} minutes.`;

  return sendEmail(to, copy.subject, html, text);
};

/* ---------- Notification emails: failures are logged, not thrown ---------- */

export const sendVerificationApprovedEmail = ({ to, fullName }) =>
  sendQuietly(
    to,
    "Your ShareNFind account is approved",
    layout(`
      <p>Hi ${escapeHtml(fullName || "there")},</p>
      <p>Your university ID has been verified. You can now list items and send borrowing requests.</p>
    `),
  );

export const sendVerificationRejectedEmail = ({ to, fullName, reason }) =>
  sendQuietly(
    to,
    "Your ShareNFind verification needs attention",
    layout(`
      <p>Hi ${escapeHtml(fullName || "there")},</p>
      <p>We couldn't verify your university ID.</p>
      <p><strong>Reason:</strong> ${escapeHtml(reason || "Not specified")}</p>
      <p>Please log in, correct your submission and resubmit.</p>
    `),
  );

export const sendItemApprovedEmail = ({ to, fullName, itemTitle }) =>
  sendQuietly(
    to,
    "Your ShareNFind item is approved",
    layout(`
      <p>Hi ${escapeHtml(fullName || "there")},</p>
      <p>Your item <strong>${escapeHtml(itemTitle)}</strong> has been approved and is now visible to other students and staff.</p>
    `),
  );

export const sendItemRejectedEmail = ({ to, fullName, itemTitle, reason }) =>
  sendQuietly(
    to,
    "Your ShareNFind item needs changes",
    layout(`
      <p>Hi ${escapeHtml(fullName || "there")},</p>
      <p>Your item <strong>${escapeHtml(itemTitle)}</strong> was not approved.</p>
      <p><strong>Reason:</strong> ${escapeHtml(reason || "Not specified")}</p>
      <p>You can edit the item in My Listings and it will be sent for review again.</p>
    `),
  );

// Add future emails here in the same pattern, e.g.:
// export const sendBorrowRequestReceivedEmail = ({ to, ownerName, itemName, borrowerName }) => ...
