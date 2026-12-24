import { config } from "dotenv";
import { Role } from "@prisma/client";
import { normalizeLoginEmail } from "@/lib/auth/password-login";
import { hashPassword } from "@/lib/auth/password";
import { prisma } from "@/lib/db";

config();

function readArg(flag: string): string | undefined {
  const index = process.argv.indexOf(flag);
  if (index === -1 || index >= process.argv.length - 1) return undefined;
  return process.argv[index + 1];
}

async function main() {
  const email = normalizeLoginEmail(
    readArg("--email") ?? process.env.COACH_EMAIL ?? "",
  );
  const name = (readArg("--name") ?? process.env.COACH_NAME ?? "").trim();
  const password = readArg("--password") ?? process.env.COACH_PASSWORD ?? "";

  if (!email || !name || !password) {
    console.error(
      [
        "Usage : npm run create-coach -- --email coach@exemple.fr --name \"Prénom Nom\" --password \"…\"",
        "Ou variables : COACH_EMAIL, COACH_NAME, COACH_PASSWORD.",
      ].join("\n"),
    );
    process.exit(1);
  }

  if (password.length < 12) {
    console.error("Le mot de passe doit faire au moins 12 caractères.");
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);

  await prisma.user.upsert({
    where: { email },
    create: {
      email,
      name,
      role: Role.COACH,
      passwordHash,
    },
    update: {
      name,
      role: Role.COACH,
      passwordHash,
    },
  });

  console.log(`Compte coach créé ou mis à jour pour ${email}.`);
}

main()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());