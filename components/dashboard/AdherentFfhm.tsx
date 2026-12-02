import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate } from "@/components/dashboard/format";
import type { getAdherentDashboard } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getAdherentDashboard>>;

export function AdherentFfhm({ data }: { data: Data }) {
  const { user } = data;
  const profile = user.profile;
  const copy = dashboardCopy.adherent;

  const rows = [
    {
      label: copy.ffhmLicence,
      value: profile?.ffhmLicence ?? null,
    },
    {
      label: copy.ffhmCategory,
      value: profile?.weightCategory ?? null,
    },
    {
      label: copy.ffhmHealth,
      value:
        profile?.healthAttestationExpiresAt != null
          ? `${profile.healthAttestationType ?? "-"} / ${formatDate(profile.healthAttestationExpiresAt)}`
          : null,
    },
    {
      label: copy.ffhmMembership,
      value:
        profile?.membershipExpiresAt != null
          ? formatDate(profile.membershipExpiresAt)
          : null,
    },
    {
      label: copy.bodyWeight,
      value:
        profile?.bodyWeightKg != null ? `${profile.bodyWeightKg} kg` : null,
    },
    {
      label: copy.ffhmGuardian,
      value: profile?.guardianContact ?? null,
    },
  ];

  const hasAny = rows.some((row) => row.value);

  return (
    <div className="flex flex-col gap-6 animate-rise">
      <section>
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {copy.ffhmPageTitle}
        </h1>
        <p className="mt-1 text-sm text-muted">{copy.ffhmPageSupport}</p>
        <p className="mt-3 text-base font-medium text-ink">{user.name}</p>
        <p className="text-sm text-muted">{user.email}</p>
      </section>

      {!hasAny ? (
        <p className="text-sm text-muted">{copy.ffhmEmpty}</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((row) =>
            row.value ? (
              <li
                key={row.label}
                className="rounded-2xl border border-border bg-surface px-4 py-3"
              >
                <p className="text-xs text-muted">{row.label}</p>
                <p className="mt-1 text-sm font-medium text-ink">{row.value}</p>
              </li>
            ) : null,
          )}
        </ul>
      )}
    </div>
  );
}
