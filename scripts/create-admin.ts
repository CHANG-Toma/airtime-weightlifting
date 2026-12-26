import { config } from "dotenv";
import { Role } from "@prisma/client";
import { createActivationToken } from "@/lib/auth/activation-token";
import { normalizeLoginEmail } from "@/lib/auth/password-login";
import { sendActivationEmail } from "@/lib/email/send-activation";
import { prisma } from "@/lib/db";

config();

function readArg(flag: string): string | undefined {
  const index = process.argv.indexOf(flag);
  if (index === -1 || index >= process.argv.length - 1) return undefined;
  return process.argv[index + 1];
}

async function main() {
  const email = normalizeLoginEmail(
    readArg("--email") ?? process.env.ADMIN_EMAIL ?? "",
  );
  const name = (readArg("--name") ?? process.env.ADMIN_NAME ?? "").trim();

  const reset = process.argv.includes("--reset");

  if (!email || !name) {
    console.error(
      [
        "Usage : npm run create-admin -- --email admin@exemple.fr --name \"Prénom Nom\"",
        "Ou variables : ADMIN_EMAIL, ADMIN_NAME. Ajouter --reset pour renvoyer un lien si le mot de passe existe déjà.",
      ].join("\n"),
    );
    process.exit(1);
  }

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, role: true },
  });
  if (existing?.passwordHash && !reset) {
    console.error(
      "Cet admin a déjà un mot de passe. Relance avec --reset pour envoyer un nouveau lien.",
    );
    process.exit(1);
  }

  const activation = createActivationToken();
  const user = await prisma.user.upsert({
    where: { email },
    create: {
      email,
      name,
      role: Role.ADMIN,
      activationToken: activation.hash,
      activationTokenExpiresAt: activation.expiresAt,
    },
    update: {
      name,
      role: Role.ADMIN,
      activationToken: activation.hash,
      activationTokenExpiresAt: activation.expiresAt,
      ...(reset ? { passwordHash: null } : {}),
    },
  });

  const sent = await sendActivationEmail({
    to: user.email,
    name: user.name,
    rawToken: activation.raw,
  });

  if (!sent.ok) {
    console.error(sent.message);
    process.exit(1);
  }

  if (sent.mode === "dev") {
    console.log(`Admin créé ou mis à jour pour ${email}.`);
    console.log(`Lien d’activation : ${sent.activationUrl}`);
    return;
  }

  console.log(`Admin créé ou mis à jour pour ${email}. Email d’activation envoyé.`);
}

main()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());