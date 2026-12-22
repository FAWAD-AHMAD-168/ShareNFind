// src/services/resend-email.js
// The only file that talks to Resend. Sends any email; knows nothing about content.
import resend from "../config/resend.js";
import logger from "../config/logger.js";

const sendEmail = async (to, subject, html, text) => {
  if (!process.env.EMAIL_FROM) {
    throw new Error("EMAIL_FROM is not set in .env");
  }

  let response;
  try {
    response = await resend.emails.send({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
      ...(text && { text }),
    });
  } catch (error) {
    // Network or SDK failure
    logger.error({ err: error, to, subject }, "Error sending email");
    throw new Error("Failed to send email");
  }

  // Resend reports API errors (bad key, unverified domain...) in response.error instead of throwing
  if (response?.error || !response?.data?.id) {
    logger.error({ err: response?.error ?? response, to, subject }, "Error sending email");
    throw new Error("Failed to send email");
  }

  logger.info({ emailId: response.data.id, to, subject }, "Email sent successfully");
  return response.data;
};

export default sendEmail;