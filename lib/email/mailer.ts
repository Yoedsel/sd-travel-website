import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null | undefined;

function getTransporter(): Transporter | null {
  if (transporter !== undefined) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;
  if (!SMTP_HOST || SMTP_HOST.startsWith("YOUR_")) {
    transporter = null; // Not configured → emails are logged instead of sent.
    return transporter;
  }
  const port = Number(SMTP_PORT ?? 465);
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
  });
  return transporter;
}

export type MailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

/** Sends an email. Never throws — callers treat email as best-effort. */
export async function sendMail(message: MailMessage): Promise<boolean> {
  const t = getTransporter();
  if (!t) {
    console.info(`[mail:dev] To: ${message.to} | ${message.subject}\n${message.text}`);
    return false;
  }
  try {
    await t.sendMail({
      from: process.env.SMTP_FROM ?? process.env.SMTP_USER,
      ...message,
    });
    return true;
  } catch (error) {
    console.error("[mail] failed to send", error);
    return false;
  }
}

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
