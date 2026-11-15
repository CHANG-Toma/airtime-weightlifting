import { dashboardCopy } from "@/components/dashboard/copy";
import { exerciseLabels } from "@/lib/data/dashboard";
import type { getAdherentDashboard } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getAdherentDashboard>>;

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(value);
}

export function AdherentDashboard({ data }: { data: Data }) {
  const { user, records, sessions } = data;
  const profile = user.profile;

  return (
    <div className="flex flex-col gap-10">
      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.health}
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">Catégorie</dt>
            <dd className="mt-1 text-base text-ink">
              {profile?.weightCategory ?? "Non renseigné"}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Licence FFHM</dt>
            <dd className="mt-1 text-base text-ink">
              {profile?.ffhmLicence ?? "Non renseignée"}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Attestation santé</dt>
            <dd className="mt-1 text-base text-ink">
              {profile?.healthAttestationExpiresAt
                ? `jusqu'au ${formatDate(profile.healthAttestationExpiresAt)}`
                : "Non renseignée"}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Cotisation</dt>
            <dd className="mt-1 text-base text-ink">
              {profile?.membershipExpiresAt
                ? `jusqu'au ${formatDate(profile.membershipExpiresAt)}`
                : "Non renseignée"}
            </dd>
          </div>
        </dl>
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.records}
        </h2>
        {records.length === 0 ? (
          <p className="mt-4 text-sm text-muted">{dashboardCopy.noRecords}</p>
        ) : (
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {records.map((record) => (
              <li
                key={record.id}
                className="flex items-baseline justify-between gap-4 py-3"
              >
                <div>
                  <p className="text-base text-ink">
                    {exerciseLabels[record.exercise]}
                  </p>
                  <p className="text-sm text-muted">
                    {formatDate(record.achievedAt)}
                  </p>
                </div>
                <p className="font-display text-lg text-ink">
                  {record.weightKg} kg
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.sessions}
        </h2>
        {sessions.length === 0 ? (
          <p className="mt-4 text-sm text-muted">{dashboardCopy.noSessions}</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-4">
            {sessions.map((session) => (
              <li key={session.id} className="border-b border-border pb-4">
                <p className="font-display text-sm uppercase tracking-[0.08em] text-ink">
                  {formatDate(session.date)}
                </p>
                {session.notes ? (
                  <p className="mt-1 text-sm text-muted">{session.notes}</p>
                ) : null}
                <ul className="mt-2 space-y-1 text-sm text-ink">
                  {session.sets.map((set) => (
                    <li key={set.id}>
                      {exerciseLabels[set.exercise]} · {set.weightKg} kg ·{" "}
                      {set.sets}×{set.reps}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
