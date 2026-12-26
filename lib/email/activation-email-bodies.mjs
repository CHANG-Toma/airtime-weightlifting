const HTML_ESCAPE = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** @param {string} value */
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE[char] ?? char);
}

/**
 * @param {{
 *   name: string;
 *   activationUrl: string;
 *   siteName: string;
 *   siteTagline: string;
 *   contactEmail?: string;
 * }} input
 */
export function buildActivationEmailBodies(input) {
  const safeName = escapeHtml(input.name.trim() || "à toi");
  const safeUrl = escapeHtml(input.activationUrl);
  const safeSite = escapeHtml(input.siteName);
  const safeTagline = escapeHtml(input.siteTagline);
  const safeContact = input.contactEmail
    ? escapeHtml(input.contactEmail)
    : undefined;

  const greetingName = input.name.trim() || "Bonjour";
  const textGreeting = input.name.trim()
    ? `Bonjour ${input.name.trim()},`
    : "Bonjour,";

  const text = [
    textGreeting,
    "",
    `Ton accès à ${input.siteName} est prêt.`,
    "Choisis ton mot de passe pour te connecter à ton espace (séances, records, compétitions).",
    "",
    "Définir mon mot de passe (lien valable 48 h) :",
    input.activationUrl,
    "",
    "Si le bouton ne fonctionne pas dans ton mail, copie-colle l’adresse ci-dessus dans ton navigateur.",
    "",
    "Ce lien expire dans 48 h. Passé ce délai, demande un nouvel envoi à ton coach ou à l’administration du club.",
    "",
    input.siteName,
    input.siteTagline,
    ...(safeContact ? [`Contact club : ${input.contactEmail}`] : []),
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="fr" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>${safeSite} - Définir ton mot de passe</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f8;-webkit-text-size-adjust:100%;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f6f8;">
    <tr>
      <td align="center" style="padding:24px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
          <tr>
            <td style="background-color:#1a2b4a;border-radius:12px 12px 0 0;padding:28px 24px 24px;text-align:center;">
              <p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.72);">
                ${safeTagline}
              </p>
              <h1 style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:26px;font-weight:700;letter-spacing:0.04em;line-height:1.15;text-transform:uppercase;color:#ffffff;">
                ${safeSite}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="background-color:#ffffff;border-left:1px solid #d8dee6;border-right:1px solid #d8dee6;padding:28px 24px 8px;">
              <p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#0a0a0a;">
                Bonjour ${safeName},
              </p>
              <p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#0a0a0a;">
                Ton accès à <strong style="color:#1a2b4a;">${safeSite}</strong> est prêt. Choisis ton mot de passe pour te connecter à ton espace adhérent ou coach.
              </p>
              <p style="margin:0 0 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#5c6570;">
                Tu pourras ensuite suivre tes séances, tes charges et tes compétitions depuis ton téléphone.
              </p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;">
                <tr>
                  <td align="center" style="border-radius:8px;background-color:#1a2b4a;">
                    <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:14px 28px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none;color:#ffffff;">
                      Définir mon mot de passe
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#5c6570;">
                Ce lien est valable <strong style="color:#0a0a0a;">48 heures</strong>.
              </p>
              <p style="margin:0 0 20px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#5c6570;">
                Le bouton ne s’affiche pas correctement&nbsp;? Copie l’adresse ci-dessous dans ton navigateur&nbsp;:
              </p>
              <p style="margin:0 0 24px;word-break:break-all;font-family:Consolas,Monaco,monospace;font-size:12px;line-height:1.45;color:#2a3f66;background-color:#f4f6f8;border:1px solid #d8dee6;border-radius:8px;padding:12px;">
                <a href="${safeUrl}" style="color:#1a2b4a;text-decoration:underline;">${safeUrl}</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#ffffff;border:1px solid #d8dee6;border-top:none;border-radius:0 0 12px 12px;padding:0 24px 28px;">
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#5c6570;text-align:center;">
                ${safeSite}${safeContact ? ` · <a href="mailto:${safeContact}" style="color:#1a2b4a;text-decoration:underline;">${safeContact}</a>` : ""}
              </p>
              <p style="margin:12px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.45;color:#5c6570;text-align:center;">
                Tu n’as pas demandé cet accès&nbsp;? Ignore ce message ou préviens le club.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { text, html, greetingName };
}

/** @param {string} siteName */
export function activationEmailSubject(siteName) {
  return `${siteName} - Définir ton mot de passe`;
}