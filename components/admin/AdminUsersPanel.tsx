"use client";

import { useActionState } from "react";
import {
  resendUserActivation,
  type AdminResendState,
} from "@/app/actions/admin-users";
import { adminCopy } from "@/components/admin/copy";
import type { AdminUserRow } from "@/lib/data/admin-users";

const initialState: AdminResendState = { ok: false, message: "" };

function ResendButton({ user }: { user: AdminUserRow }) {
  const [state, action, pending] = useActionState(
    resendUserActivation,
    initialState,
  );

  if (user.role === "ADMIN") return null;

  return (
    <form action={action} className="mt-3">
      <input type="hidden" name="userId" value={user.id} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 w-full items-center justify-center rounded-2xl border border-border px-4 text-sm font-medium text-ink transition-colors hover:border-navy hover:text-navy disabled:opacity-60"
      >
        {pending
          ? adminCopy.resending
          : user.hasPassword
            ? adminCopy.resetAccess
            : adminCopy.resendAccess}
      </button>
      {state.message ? (
        <p
          className={`mt-2 text-sm ${state.ok ? "text-ink" : "text-red-700"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}
      {state.ok && state.activationUrl ? (
        <p className="mt-2 break-all text-sm text-muted">{state.activationUrl}</p>
      ) : null}
    </form>
  );
}

export function AdminUsersPanel({ users }: { users: AdminUserRow[] }) {
  return (
    <section className="grid gap-3">
      <h2 className="font-display text-lg uppercase tracking-tight text-ink">
        {adminCopy.usersTitle}
      </h2>
      {users.length === 0 ? (
        <p className="text-sm text-muted">{adminCopy.usersEmpty}</p>
      ) : (
        <ul className="grid gap-3">
          {users.map((user) => (
            <li
              key={user.id}
              className="rounded-2xl border border-border bg-surface px-4 py-4"
            >
              <p className="font-medium text-ink">{user.name}</p>
              <p className="mt-1 break-all text-sm text-muted">{user.email}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.12em] text-navy">
                {user.role === "ADMIN"
                  ? adminCopy.roleAdmin
                  : user.role === "COACH"
                    ? adminCopy.roleCoach
                    : adminCopy.roleAdherent}
                {", "}
                {user.hasPassword
                  ? adminCopy.statusActive
                  : user.activationPending
                    ? adminCopy.statusPending
                    : adminCopy.statusNoPassword}
              </p>
              <ResendButton user={user} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
