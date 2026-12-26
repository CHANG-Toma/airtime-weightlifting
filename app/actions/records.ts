"use server";

import { revalidatePath } from "next/cache";
import { RecordSource, Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth/session";
import { setPersonalMax } from "@/lib/records/update";
import { checkRateLimit, pruneRateLimitBuckets } from "@/lib/security/rate-limit";
import { parsePersonalRecordForm } from "@/lib/validation/forms";

export type RecordActionState = {
  ok: boolean;
  message: string;
  recordBroken?: boolean;
};

export async function updatePersonalMax(
  _prev: RecordActionState | null,
  formData: FormData,
): Promise<RecordActionState> {
  let session;
  try {
    session = await requireSession([Role.ADHERENT]);
  } catch {
    redirect("/mon-espace");
  }

  pruneRateLimitBuckets();
  const limited = checkRateLimit(`record-max:${session.id}`, 30, 60_000);
  if (!limited.ok) {
    return { ok: false, message: "rate_limited" };
  }

  let input;
  try {
    input = parsePersonalRecordForm(formData);
  } catch {
    return { ok: false, message: "invalid" };
  }

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const result = await setPersonalMax({
    userId: session.id,
    exercise: input.exercise,
    weightKg: input.weightKg,
    achievedAt: today,
    source: RecordSource.TRAINING,
  });

  if (!result.ok) {
    return { ok: false, message: result.reason };
  }

  revalidatePath("/dashboard/adherent");
  revalidatePath("/dashboard/adherent/max");

  return {
    ok: true,
    message: "updated",
    recordBroken: true,
  };
}
