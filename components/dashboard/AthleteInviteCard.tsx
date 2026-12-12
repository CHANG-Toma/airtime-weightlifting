"use client";

import { useActionState } from "react";
import {
  sendAthleteInvite,
  type InviteActionState,
} from "@/app/actions/invite";
import { dashboardCopy } from "@/components/dashboard/copy";
import { secondaryClass, submitClass } from "@/components/dashboard/forms";

const initialState: InviteActionState = { ok: false, message: "" };

type AthleteInviteCardProps = {
  userId: string;
  inviteSentAt: Date | null;
  firstLoginAt: Date | null;
};

function formatInviteDate(value: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(value);
}

export function AthleteInviteCard({
  userId,
  inviteSentAt,
  firstLoginAt,
}: AthleteInviteCardProps) {
  const copy = dashboardCopy.athleteInvite;
  const [state, action, pending] = useActionState(
    sendAthleteInvite,
    initialState,
  );

  if (firstLoginAt) {
    return (
      <section className="rounded-2xl border border-border bg-surface px-4 py-4">
        <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.title}
        </p>
        <p className="mt-2 text-sm text-ink">
          {copy.active} {formatInviteDate(firstLoginAt)}
        </p>
      </section>
    );
  }

  const alreadySent = inviteSentAt != null;

  return (
    <section className="rounded-2xl border border-border bg-surface px-4 py-4">
      <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
        {copy.title}
      </p>
      <p className="mt-2 text-sm text-muted">
        {alreadySent
          ? `${copy.sent} ${formatInviteDate(inviteSentAt)}`
          : copy.pending}
      </p>

      <form action={action} className="mt-4 flex flex-col gap-3">
        <input type="hidden" name="userId" value={userId} />
        <button
          type="submit"
          disabled={pending}
          className={
            alreadySent
              ? `${secondaryClass} w-full`
              : `${submitClass} sm:w-full`
          }
        >
          {pending
            ? copy.sending
            : alreadySent
              ? copy.resend
              : copy.send}
        </button>
      </form>

      {state.message ? (
        <p
          className={`mt-3 text-sm ${state.ok ? "text-navy" : "text-red-700"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}

      {state.ok && state.inviteUrl ? (
        <p className="mt-2 break-all rounded-xl bg-background px-3 py-2 text-xs text-muted">
          {state.inviteUrl}
        </p>
      ) : null}
    </section>
  );
}
