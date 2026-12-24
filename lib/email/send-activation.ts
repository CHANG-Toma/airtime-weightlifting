import { site } from "@/lib/site";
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

function activationBodies(activationUrl: string) {
  const text = [
    `Bonjour,`,
    "",
    `Ton compte ${site.name} est prêt.`,
    "Définis ton mot de passe avec ce lien (valable 48 h) :",
    activationUrl,
    "",
    site.name,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="fr">
<body style="font-family:system-ui,sans-serif;color:#1a1a1a;line-height:1.5;margin:0;padding:16px">
<p>Ton compte ${site.name} est prêt.</p>
<p><a href="${activationUrl}" style="display:inline-block;background:#1a2b4a;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px">Définir mon mot de passe</a></p>
<p style="word-break:break-all;font-size:14px;color:#555">${activationUrl}</p>
<p style="font-size:14px;color:#555">Ce lien expire dans 48 h.</p>
</body>
</html>`;

  return { text, html };
}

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
    const { text, html } = activationBodies(activationUrl);
    await transporter.sendMail({
      from: mailFromAddress(),
      to: input.to,
      subject: `${site.name} — Définir ton mot de passe`,
      text,
      html,
    });
    return { ok: true, mode: "email" };
  } catch {
    return { ok: false, message: "Envoi du mail impossible." };
  }
}