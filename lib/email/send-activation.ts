import {
  activationEmailSubject,
  buildActivationEmailContent,
} from "@/lib/email/activation-template";
import { buildActivationUrl } from "@/lib/email/app-url";
import { createSmtpTransporter, mailFromAddress, smtpConfigured } from "@/lib/email/smtp";

export type SendActivationEmailInput = {
  to: string;
  name: string;
  rawToken: string;
};

export type SendActivationEmailResult =
  | { ok: true; mode: "email" }
  | { ok: true; mode: "dev"; activationUrl: string }
  | { ok: false; message: string };

export async function sendActivationEmail(
  input: SendActivationEmailInput,
): Promise<SendActivationEmailResult> {
  const activationUrl = buildActivationUrl(input.rawToken);

  if (!smtpConfigured()) {
    if (process.env.NODE_ENV === "production") {
      return {
        ok: false,
        message: "Email non configuré (SMTP_HOST / SMTP_PORT / SMTP_FROM).",
      };
    }
    return { ok: true, mode: "dev", activationUrl };
  }

  try {
    const transporter = createSmtpTransporter();
    const { text, html } = buildActivationEmailContent({
      name: input.name,
      activationUrl,
    });
    await transporter.sendMail({
      from: mailFromAddress(),
      to: input.to,
      subject: activationEmailSubject(),
      text,
      html,
    });
    return { ok: true, mode: "email" };
  } catch {
    return { ok: false, message: "Envoi du mail impossible." };
  }
}