import nodemailer from "nodemailer";

let transporter = null;
if (process.env.SMTP_URL) {
  transporter = nodemailer.createTransport(process.env.SMTP_URL);
}

export async function sendEmail({ to, subject, body, html }) {
  if (!transporter) {
    console.log("[mail:dryrun]", { to, subject });
    return { messageId: `dry-${Date.now()}`, accepted: [to], rejected: [] };
  }
  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to, subject, text: body, html
  });
  return {
    messageId: info.messageId,
    accepted: info.accepted || [],
    rejected: info.rejected || [],
    response: info.response
  };
}