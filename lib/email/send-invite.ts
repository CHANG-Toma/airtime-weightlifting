import { site } from "@/lib/site";
import { appBaseUrl } from "@/lib/email/app-url";
import { createSmtpTransporter, mailFromAddress, smtpConfigured } from "@/lib/email/smtp";

type SendInviteEmailInput = {
  to: string;
  athleteName: string;
  inviteUrl: string;
};

export type SendInviteEmailResult =
  | { ok: true; mode: "email" }
  | { ok: true; mode: "dev"; inviteUrl: string }
  | { ok: false; message: string };

export function buildInviteUrl(rawToken: string) {
  return `${appBaseUrl()}/invitation/${rawToken}`;
}

export async function sendInviteEmail(
  input: SendInviteEmailInput,
): Promise<SendInviteEmailResult> {
  if (!smtpConfigured()) {
    if (process.env.NODE_ENV === "production") {
      return {
        ok: false,
        message: "Email non configuré (SMTP_HOST / SMTP_PORT / SMTP_FROM).",
      };
    }
    return { ok: true, mode: "dev", inviteUrl: input.inviteUrl };
  }

  try {
    const transporter = createSmtpTransporter();
    const firstName = input.athleteName.split(" ")[0] ?? input.athleteName;
    await transporter.sendMail({
      from: mailFromAddress(),
      to: input.to,
      subject: `Ton accès ${site.name}`,
      text: [
        `Bonjour ${firstName},`,
        "",
        `Ton coach t'a créé un accès à ${site.name}.`,
        "Ouvre ce lien pour te connecter (valable 7 jours) :",
        input.inviteUrl,
        "",
        "Si tu n'attendais pas ce message, ignore-le.",
        "",
        site.name,
      ].join("\n"),
    });

    return { ok: true, mode: "email" };
  } catch {
    return { ok: false, message: "Envoi du mail impossible." };
  }
}
