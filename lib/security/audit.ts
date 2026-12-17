import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

/**
 * Journal d’actions sensibles (résultats, overrides coach).
 * Pas de PII (emails, noms) dans meta.
 */
export async function writeAuditLog(input: {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  meta?: Record<string, string | number | boolean | null>;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        meta: (input.meta ?? undefined) as Prisma.InputJsonValue | undefined,
      },
    });
  } catch {
    // Ne bloque jamais le flux métier si le journal échoue.
  }
}
