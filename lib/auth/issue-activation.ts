import { createActivationToken } from "@/lib/auth/activation-token";
import { prisma } from "@/lib/db";
import {
  sendActivationEmail,
  type SendActivationEmailResult,
} from "@/lib/email/send-activation";

/** Pose un jeton d'activation et envoie le lien mot de passe. */
export async function issueUserActivation(user: {
  id: string;
  email: string;
  name: string;
}): Promise<SendActivationEmailResult> {
  const activation = createActivationToken();

  await prisma.user.update({
    where: { id: user.id },
    data: {
      activationToken: activation.hash,
      activationTokenExpiresAt: activation.expiresAt,
      inviteSentAt: new Date(),
    },
  });

  return sendActivationEmail({
    to: user.email,
    name: user.name,
    rawToken: activation.raw,
  });
}
