import { SessionLogForm } from "@/components/dashboard/SessionLogForm";
import { BoxSlotsPanel } from "@/components/dashboard/BoxSlotsPanel";
import { RecordProgress } from "@/components/dashboard/RecordProgress";
import { dashboardCopy } from "@/components/dashboard/copy";
import { formatDate, formatKg } from "@/components/dashboard/format";
import { exerciseLabels } from "@/lib/data/dashboard";
import type { getAdherentDashboard } from "@/lib/data/dashboard";

type Data = Awaited<ReturnType<typeof getAdherentDashboard>>;

function LiftTile({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <li
      className={`rounded-2xl border px-3 py-3 ${
        emphasize
          ? "border-navy/30 bg-navy text-white"
          : "border-border bg-surface text-ink"
      }`}
    >
      <p
        className={`text-xs ${emphasize ? "text-white/70" : "text-muted"}`}
      >
        {label}
      </p>
      <p className="mt-1 font-display text-2xl tracking-tight">{value}</p>
    </li>
  );
}

export function AdherentDashboard({ data }: { data: Data }) {
  const {
    user,
    records,
    sessions,
    progress,
    lifts,
    focus,
    strength,
    sessionsThisWeek,
    nextCompetition,
    isBox,
    openSlots,
  } = data;
  const profile = user.profile;
  const firstName = user.name.split(" ")[0] ?? user.name;

  return (
    <div className="flex flex-col gap-6 animate-rise">
      <section className="rounded-3xl border border-border bg-surface p-5 shadow-[0_18px_50px_-32px_rgba(26,43,74,0.5)]">
        <p className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.adherent.greeting} {firstName}
        </p>
        <div className="mt-3 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted">
              {dashboardCopy.adherent.totalLabel}
            </p>
            <p className="font-display text-5xl leading-none tracking-tight text-ink">
              {lifts.total != null ? lifts.total : "-"}
              <span className="ml-1 text-lg text-muted">
                {dashboardCopy.adherent.kg}
              </span>
            </p>
          </div>
          <div className="text-right text-sm text-muted">
            <p>{profile?.weightCategory ?? "Catégorie -"}</p>
            <p className="mt-1">
              {sessionsThisWeek} {dashboardCopy.adherent.weekSessions}
            </p>
          </div>
        </div>
      </section>

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <LiftTile
          label={exerciseLabels.SNATCH}
          value={formatKg(lifts.snatch)}
        />
        <LiftTile
          label={exerciseLabels.CLEAN_AND_JERK}
          value={formatKg(lifts.cleanAndJerk)}
        />
        <LiftTile
          label={exerciseLabels.FRONT_SQUAT}
          value={formatKg(lifts.frontSquat)}
        />
        <LiftTile
          label={exerciseLabels.BACK_SQUAT}
          value={formatKg(lifts.backSquat)}
        />
      </ul>

      <section className="rounded-2xl border border-navy/20 bg-navy/5 px-4 py-4">
        <BoxSlotsPanel
          slots={openSlots}
          title={
            isBox
              ? dashboardCopy.box.title
              : dashboardCopy.adherent.trainingTitle
          }
          support={
            isBox ? dashboardCopy.box.support : dashboardCopy.training.support
          }
        />
      </section>

      {data.prediction.estimateKg != null ? (
        <section className="rounded-2xl border border-navy/25 bg-navy/5 px-4 py-4">
          <p className="font-display text-xs uppercase tracking-[0.12em] text-navy">
            {dashboardCopy.adherent.estimateTitle}
          </p>
          <p className="mt-2 font-display text-3xl text-ink">
            {data.prediction.estimateKg}
            <span className="ml-1 text-base text-muted">
              {dashboardCopy.adherent.kg}
            </span>
          </p>
          <p className="mt-1 text-sm text-muted">
            {data.prediction.method}
          </p>
          <p className="mt-1 text-xs text-muted">
            {dashboardCopy.adherent.estimateHint}
          </p>
        </section>
      ) : null}

      {(focus || strength) && (
        <section className="grid gap-2 sm:grid-cols-2">
          {focus ? (
            <div className="rounded-2xl border border-border bg-surface p-4">
              <p className="font-display text-xs uppercase tracking-[0.12em] text-navy">
                {dashboardCopy.adherent.focusTitle}
              </p>
              <p className="mt-2 text-sm font-medium text-ink">{focus.title}</p>
              <p className="mt-1 text-sm text-muted">{focus.detail}</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-4">
              <p className="text-sm text-muted">
                {dashboardCopy.adherent.emptyFocus}
              </p>
            </div>
          )}
          {strength ? (
            <div className="rounded-2xl border border-navy/20 bg-navy/5 p-4">
              <p className="font-display text-xs uppercase tracking-[0.12em] text-navy">
                {dashboardCopy.adherent.strengthTitle}
              </p>
              <p className="mt-2 text-sm font-medium text-ink">
                {strength.title}
              </p>
              <p className="mt-1 text-sm text-muted">{strength.detail}</p>
            </div>
          ) : null}
        </section>
      )}

      {nextCompetition ? (
        <section className="rounded-2xl border border-border bg-surface px-4 py-4">
          <p className="font-display text-xs uppercase tracking-[0.12em] text-navy">
            {dashboardCopy.adherent.nextComp}
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-base font-medium text-ink">
                {nextCompetition.name}
              </p>
              <p className="mt-0.5 text-sm text-muted">
                {formatDate(nextCompetition.date)}
                {nextCompetition.location
                  ? ` / ${nextCompetition.location}`
                  : ""}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-xs text-muted">
                {dashboardCopy.adherent.engagement}
              </p>
              <p className="font-display text-lg text-ink">
                {formatKg(nextCompetition.declaredTotal)}
              </p>
            </div>
          </div>
        </section>
      ) : null}

      <SessionLogForm />

      <section className="rounded-2xl border border-border bg-surface p-4">
        <RecordProgress points={progress} />
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {dashboardCopy.sessions}
        </h2>
        {sessions.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{dashboardCopy.noSessions}</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {sessions.map((session) => (
              <li
                key={session.id}
                className="rounded-2xl border border-border bg-surface px-4 py-3"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-ink">
                    {formatDate(session.date)}
                  </p>
                  <p className="text-xs text-muted">
                    {session.sets.length} séries
                  </p>
                </div>
                {session.notes ? (
                  <p className="mt-1 text-xs text-muted">{session.notes}</p>
                ) : null}
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  {session.sets
                    .map(
                      (set) =>
                        `${exerciseLabels[set.exercise]} ${set.weightKg}kg ${set.sets}×${set.reps}`,
                    )
                    .join(" / ")}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-surface p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            {dashboardCopy.health}
          </h2>
          <p className="text-xs text-muted">
            {dashboardCopy.adherent.dossierHint}
          </p>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-muted">Licence</dt>
            <dd className="mt-0.5 text-ink">
              {profile?.ffhmLicence ?? "-"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Catégorie</dt>
            <dd className="mt-0.5 text-ink">
              {profile?.weightCategory ?? "-"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Santé</dt>
            <dd className="mt-0.5 text-ink">
              {profile?.healthAttestationExpiresAt
                ? formatDate(profile.healthAttestationExpiresAt)
                : "-"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Cotisation</dt>
            <dd className="mt-0.5 text-ink">
              {profile?.membershipExpiresAt
                ? formatDate(profile.membershipExpiresAt)
                : "-"}
            </dd>
          </div>
        </dl>
      </section>

      {records.length > 0 ? (
        <p className="text-center text-xs text-muted">
          {records.length} records suivis / source entraînement ou compétition
        </p>
      ) : null}
    </div>
  );
}
