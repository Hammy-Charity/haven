import "server-only";
import { Resend } from "resend";
import { env } from "@/lib/env";

/**
 * Sends an email with Resend. Without RESEND_API_KEY (demo mode) nothing is sent:
 * the message is logged on the server instead.
 */
export async function sendEmail(msg: { to: string; subject: string; text: string; html?: string }) {
  if (!env.resendKey) {
    console.info(`[email not sent: no RESEND_API_KEY] to=${msg.to} subject="${msg.subject}"`);
    return { sent: false as const };
  }
  const resend = new Resend(env.resendKey);
  const { error } = await resend.emails.send({ from: env.emailFrom, to: msg.to, subject: msg.subject, text: msg.text, html: msg.html });
  if (error) {
    console.error("Resend error", error);
    return { sent: false as const, error: error.message };
  }
  return { sent: true as const };
}

/** Escape user text before putting it in an email's HTML. */
export function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
