import nodemailer from "nodemailer";

/**
 * Checks whether SMTP credentials are configured in environment variables.
 */
export function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}

/**
 * Sends an email using the configured SMTP transporter.
 */
export async function sendEmail({ to, replyTo, subject, text }) {
  if (!isSmtpConfigured()) {
    const err = new Error(
      "Email service is not configured. Add SMTP_HOST, SMTP_USER, and SMTP_PASS (Gmail App Password) in server environment variables."
    );
    err.statusCode = 503;
    throw err;
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  return transporter.sendMail({
    from: `Azeesha Naveed <${process.env.SMTP_USER}>`,
    to,
    replyTo: replyTo || process.env.NOTIFY_EMAIL || process.env.SMTP_USER,
    subject,
    text
  });
}
