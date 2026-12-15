import resend from "../config/resend.js";
import logger from "../config/logger.js";

const sendEmail = async (to, subject, html) => {
  try {
    const response = await resend.emails.send({
      from: "onboarding@resend.dev",
      to,
      subject,
      html,
    });

    if(!response?.data?.id) {
      logger.error({ err: response }, "Error sending email");
      throw new Error("Failed to send email");
    }

    logger.info(
      {
        emailId: response?.data?.id,
      },
      "Email sent successfully",
    );

    return response;
  } catch (error) {
    logger.error({ err: error }, "Error sending email");

    throw new Error("Failed to send email");
  }
};

export default sendEmail;
