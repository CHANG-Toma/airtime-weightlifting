/**
 * Bootstrap admin dans le conteneur de prod (sans tsx).
 * Usage : node scripts/create-admin.mjs --email … --name "…"
 */
import { createHash, randomBytes } from "node:crypto";
import { PrismaClient, Role } from "@prisma/client";
import nodemailer from "nodemailer";
import {
  activationEmailSubject,
  buildActivationEmailBodies,
} from "../lib/email/activation-email-bodies.mjs";

const SITE = {
  name: "AirTime Weightlifting",
  tagline: "Haltérophilie, Bois-d'Arcy",
  contactEmail: "contact@airtime-training.fr",
};

const prisma = new PrismaClient();
const ACTIVATION_TTL_MS = 1000 * 60 * 60 * 48;

function readArg(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1 || index >= process.argv.length - 1) return undefined;
  return process.argv[index + 1];
}

function hashActivationToken(raw) {
  return createHash("sha256").update(raw).digest("base64url");
}

function appBaseUrl() {
  const explicit = process.env.APP_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") {
    throw new Error("APP_URL manquant.");
  }
  return "http://localhost:3000";
}

function mailFromAddress() {
  return (
    process.env.SMTP_FROM?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    ""
  );
}

function smtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_PORT?.trim() &&
      mailFromAddress(),
  );
}

async function sendActivationEmail({ to, name, rawToken }) {
  const activationUrl = `${appBaseUrl()}/activer/${rawToken}`;

  if (!smtpConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email non configuré (SMTP_HOST / SMTP_PORT / SMTP_FROM).");
    }
    return { mode: "dev", activationUrl };
  }

  const port = Number(process.env.SMTP_PORT);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth:
      process.env.SMTP_USER?.trim() && process.env.SMTP_PASS
        ? {
            user: process.env.SMTP_USER.trim(),
            pass: process.env.SMTP_PASS,
          }
        : undefined,
  });

  const { text, html } = buildActivationEmailBodies({
    name: name ?? "",
    activationUrl,
    siteName: SITE.name,
    siteTagline: SITE.tagline,
    contactEmail: SITE.contactEmail,
  });

  await transporter.sendMail({
    from: mailFromAddress(),
    to,
    subject: activationEmailSubject(SITE.name),
    text,
    html,
  });

  return { mode: "email" };
}

async function main() {
  const email = (readArg("--email") ?? process.env.ADMIN_EMAIL ?? "")
    .trim()
    .toLowerCase();
  const name = (readArg("--name") ?? process.env.ADMIN_NAME ?? "").trim();
  const reset = process.argv.includes("--reset");

  if (!email || !name) {
    console.error(
      'Usage : node scripts/create-admin.mjs --email admin@exemple.fr --name "Prénom Nom"',
    );
    process.exit(1);
  }

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { passwordHash: true },
  });
  if (existing?.passwordHash && !reset) {
    console.error(
      "Cet admin a déjà un mot de passe. Relance avec --reset pour envoyer un nouveau lien.",
    );
    process.exit(1);
  }

  const raw = randomBytes(32).toString("base64url");
  const activationToken = hashActivationToken(raw);
  const activationTokenExpiresAt = new Date(Date.now() + ACTIVATION_TTL_MS);

  await prisma.user.upsert({
    where: { email },
    create: {
      email,
      name,
      role: Role.ADMIN,
      activationToken,
      activationTokenExpiresAt,
    },
    update: {
      name,
      role: Role.ADMIN,
      activationToken,
      activationTokenExpiresAt,
      ...(reset ? { passwordHash: null } : {}),
    },
  });

  const sent = await sendActivationEmail({ to: email, name, rawToken: raw });
  if (sent.mode === "dev") {
    console.log(`Admin créé ou mis à jour pour ${email}.`);
    console.log(`Lien d’activation : ${sent.activationUrl}`);
    return;
  }

  console.log(`Admin créé ou mis à jour pour ${email}. Email d’activation envoyé.`);
}

main()
  .catch((error) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
