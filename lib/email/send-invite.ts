import nodemailer from "nodemailer";
import { site } from "@/lib/site";

type SendInviteEmailInput = {
  to: string;
  athleteName: string;
  inviteUrl: string;
};

export type SendInviteEmailResult =
  | { ok: true; mode: "email" }
  | { ok: true; mode: "dev"; inviteUrl: string }
  | { ok: false; message: string };

/** URL publique obligatoire en prod (Docker / VPS). */
function appBaseUrl() {
  const explicit = process.env.APP_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") {
    throw new Error("APP_URL manquant (ex. https://haltéro.ton-domaine.fr).");
  }
  return "http://localhost:3000";
}

export function buildInviteUrl(rawToken: string) {
  return `${appBaseUrl()}/invitation/${rawToken}`;
}

function smtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_PORT?.trim() &&
      process.env.EMAIL_FROM?.trim(),
  );
}

export async function sendInviteEmail(
  input: SendInviteEmailInput,
): Promise<SendInviteEmailResult> {
  if (!smtpConfigured()) {
    if (process.env.NODE_ENV === "production") {
      return {
        ok: false,
        message: "Email non configuré (SMTP_HOST / SMTP_PORT / EMAIL_FROM).",
      };
    }
    return { ok: true, mode: "dev", inviteUrl: input.inviteUrl };
  }

  try {
    const port = Number(process.env.SMTP_PORT);
    const secure = process.env.SMTP_SECURE === "true" || port === 465;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth:
        process.env.SMTP_USER?.trim() && process.env.SMTP_PASS
          ? {
              user: process.env.SMTP_USER.trim(),
              pass: process.env.SMTP_PASS,
            }
          : undefined,
    });

    const firstName = input.athleteName.split(" ")[0] ?? input.athleteName;
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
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
