import nodemailer, { type Transporter } from "nodemailer";

/**
 * Gmail SMTP transport.
 *
 * Set these in .env.local (see .env.example):
 *   SMTP_USER  - the Gmail address that sends the mail
 *   SMTP_PASS  - a Google *App Password*, not the normal account password
 */
const SMTP_HOST = process.env.SMTP_HOST || "smtp.gmail.com";
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";

export const MAIL_FROM_NAME = process.env.MAIL_FROM_NAME || "Data Analysis Bootcamp";

/** Where mentor submissions are delivered. Overridable for testing. */
export const FEEDBACK_INBOX = process.env.FEEDBACK_INBOX || "shamzbridgeconsult@gmail.com";

export function isMailConfigured() {
  return Boolean(SMTP_USER && SMTP_PASS);
}

let cached: Transporter | null = null;

function getTransport(): Transporter {
  if (!cached) {
    cached = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return cached;
}

export interface MailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

export interface SendMailInput {
  to: string;
  cc?: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  attachments?: MailAttachment[];
}

export async function sendMail(input: SendMailInput) {
  if (!isMailConfigured()) {
    throw new Error(
      "Email is not configured. Add SMTP_USER and SMTP_PASS to .env.local (see .env.example).",
    );
  }

  return getTransport().sendMail({
    from: `"${MAIL_FROM_NAME}" <${SMTP_USER}>`,
    to: input.to,
    cc: input.cc,
    replyTo: input.replyTo,
    subject: input.subject,
    text: input.text,
    html: input.html,
    attachments: input.attachments,
  });
}
