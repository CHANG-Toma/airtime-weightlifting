import { markEntryTestPassed } from "@/app/actions/box";
import { CoachShell } from "@/components/dashboard/CoachShell";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession, roleLabel } from "@/lib/auth/coach";
import { getBoxConversionBoard } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.nav.box,
  robots: { index: false, follow: false },
};

export default async function BoxPage() {
  const session = await requireCoachSession();
  const data = await getBoxConversionBoard();

  return (
    <CoachShell
      title={dashboardCopy.nav.box}
      support="Parcours conversion box → haltéro (KPI ≥ 10 tests). US-09 créneaux."
      userName={session.name}
      roleLabel={roleLabel(session.role)}
    >
      <div className="flex flex-col gap-8">
        <section>
          <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            Membres box
          </h2>
          <ul className="mt-3 divide-y divide-border border border-border bg-surface">
            {data.boxMembers.map((member) => (
              <li key={member.id} className="px-4 py-3 text-sm text-ink">
                {member.name}
                <span className="ml-2 text-xs text-muted">{member.email}</span>
              </li>
            ))}
            {data.boxMembers.length === 0 ? (
              <li className="px-4 py-3 text-sm text-muted">Aucun membre box.</li>
            ) : null}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            Tests d&apos;entrée
          </h2>
          <ul className="mt-3 divide-y divide-border border border-border bg-surface">
            {data.tests.map((test) => (
              <li
                key={test.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div>
                  <p className="text-sm text-ink">{test.user.name}</p>
                  <p className="text-xs text-muted">{test.status}</p>
                </div>
                {test.status !== "PASSED" ? (
                  <form action={markEntryTestPassed}>
                    <input type="hidden" name="testId" value={test.id} />
                    <button
                      type="submit"
                      className="inline-flex h-9 items-center bg-navy px-3 text-xs font-medium text-white"
                    >
                      Valider le test
                    </button>
                  </form>
                ) : (
                  <span className="text-xs text-navy">Réussi</span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
            Créneaux ouverts box
          </h2>
          <p className="mt-1 text-sm text-muted">
            Gérés dans{" "}
            <a
              href="/dashboard/coach/entrainement"
              className="text-navy underline-offset-2 hover:underline"
            >
              Entraînement
            </a>
            .
          </p>
          <ul className="mt-3 divide-y divide-border border border-border bg-surface">
            {data.slots.map((slot) => (
              <li key={slot.id} className="px-4 py-3 text-sm">
                <p className="font-medium text-ink">{slot.title}</p>
                <p className="text-ink">
                  {slot.startsAt.toLocaleString("fr-FR")} / coach {slot.coachName}
                </p>
                <p className="text-xs text-muted">
                  {slot._count.reservations}/{slot.capacity} places
                </p>
              </li>
            ))}
            {data.slots.length === 0 ? (
              <li className="px-4 py-3 text-sm text-muted">
                Aucun créneau ouvert aux membres box.
              </li>
            ) : null}
          </ul>
        </section>
      </div>
    </CoachShell>
  );
}
