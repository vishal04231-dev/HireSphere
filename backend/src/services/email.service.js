import nodemailer from 'nodemailer';

const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

/**
 * Sends an email via configured SMTP or falls back to console logging in development.
 * @param {{ to: string, subject: string, html?: string, text?: string }} options
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  const from = process.env.EMAIL_FROM || 'noreply@hiresphere.io';

  if (!isSmtpConfigured()) {
    console.log('────────────────────────────────────────────────────────');
    console.log('[EmailService - Console Fallback (SMTP not configured)]');
    console.log(`To: ${to}`);
    console.log(`From: ${from}`);
    console.log(`Subject: ${subject}`);
    if (text) console.log(`Text:\n${text}`);
    if (html && !text) console.log(`HTML:\n${html}`);
    console.log('────────────────────────────────────────────────────────');
    return { mocked: true };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });
};
