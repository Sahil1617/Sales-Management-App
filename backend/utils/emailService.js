const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * sendEmail options:
 * { to, subject, text, html, attachments }
 * attachments: [{ filename, path }, ...] (absolute or relative)
 */
async function sendEmail({ to, subject, text, html, attachments = [] }) {
  try {
    if (!to) throw new Error("No recipient provided to sendEmail");

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      text,
      html,
      attachments, // forward attachments to nodemailer
    });

    // optional: return info for debugging
    return info;
  } catch (err) {
    console.error("sendEmail error:", err);
    throw err;
  }
}

module.exports = { sendEmail, transporter };
