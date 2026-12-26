"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { applyEntryResultAndRecords } from "@/lib/competitions/results";
import { COACH_STAFF_ROLES } from "@/lib/auth/roles";
import { requireSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/security/audit";
import { parseAnnouncedBarsForm } from "@/lib/validation/forms";

export type ResultActionState = {
  ok: boolean;
  message: string;
};

function optionalOk(value: FormDataEntryValue | null) {
  if (value == null || String(value).trim() === "") return null;
  const raw = String(value);
  if (raw === "true" || raw === "on" || raw === "1") return true;
  if (raw === "false" || raw === "0") return false;
  return null;
}

export async function saveCompetitionResults(
  _prev: ResultActionState | null,
  formData: FormData,
): Promise<ResultActionState> {
  let session;
  try {
    session = await requireSession([...COACH_STAFF_ROLES]);
  } catch {
    redirect("/mon-espace");
  }

  let bars;
  try {
    bars = parseAnnouncedBarsForm(formData);
  } catch {
    return { ok: false, message: "Vérifie les essais." };
  }

  // Checkbox absente = essai non réussi (édition admin).
  const snatch1Ok =
    optionalOk(formData.get("snatch1Ok")) ??
    (bars.snatch1 != null ? false : null);
  const snatch2Ok =
    optionalOk(formData.get("snatch2Ok")) ??
    (bars.snatch2 != null ? false : null);
  const snatch3Ok =
    optionalOk(formData.get("snatch3Ok")) ??
    (bars.snatch3 != null ? false : null);
  const cleanJerk1Ok =
    optionalOk(formData.get("cleanJerk1Ok")) ??
    (bars.cleanJerk1 != null ? false : null);
  const cleanJerk2Ok =
    optionalOk(formData.get("cleanJerk2Ok")) ??
    (bars.cleanJerk2 != null ? false : null);
  const cleanJerk3Ok =
    optionalOk(formData.get("cleanJerk3Ok")) ??
    (bars.cleanJerk3 != null ? false : null);

  await prisma.competitionEntry.update({
    where: { id: bars.entryId },
    data: {
      snatch1: bars.snatch1,
      snatch2: bars.snatch2,
      snatch3: bars.snatch3,
      cleanJerk1: bars.cleanJerk1,
      cleanJerk2: bars.cleanJerk2,
      cleanJerk3: bars.cleanJerk3,
      snatch1Ok,
      snatch2Ok,
      snatch3Ok,
      cleanJerk1Ok,
      cleanJerk2Ok,
      cleanJerk3Ok,
      present: true,
    },
  });

  const { entry, resultTotal } = await applyEntryResultAndRecords(bars.entryId);

  await writeAuditLog({
    actorId: session.id,
    action: "competition.saveResults",
    entityType: "CompetitionEntry",
    entityId: bars.entryId,
    meta: {
      competitionId: entry.competitionId,
      resultTotal: resultTotal ?? null,
      override: true,
    },
  });

  revalidatePath("/dashboard/coach/competitions");
  revalidatePath(`/dashboard/coach/competitions/${entry.competitionId}/seance`);
  revalidatePath(`/dashboard/coach/adherents/${entry.userId}`);

  return {
    ok: true,
    message:
      resultTotal != null
        ? `Résultats enregistrés. Total ${resultTotal} kg.`
        : "Essais enregistrés (total incomplet).",
  };
}
