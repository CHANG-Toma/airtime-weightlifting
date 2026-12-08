import Link from "next/link";
import { markEntryTestPassed } from "@/app/actions/box";
import { dashboardCopy } from "@/components/dashboard/copy";
import { requireCoachSession } from "@/lib/auth/coach";
import { getBoxConversionBoard } from "@/lib/data/dashboard";

export const instant = false;

export const metadata = {
  title: dashboardCopy.boxPage.title,
  robots: { index: false, follow: false },
};

export default async function BoxPage() {
  await requireCoachSession();
  const data = await getBoxConversionBoard();
  const copy = dashboardCopy.boxPage;

  return (
    <div className="flex flex-col gap-8 animate-rise">
      <div>
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {copy.title}
        </h1>
        <p className="mt-1 text-sm text-muted">{copy.support}</p>
      </div>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.membersTitle}
        </h2>
        <ul className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {data.boxMembers.map((member) => (
            <li key={member.id} className="px-4 py-3 text-sm text-ink">
              {member.name}
              <span className="ml-2 text-xs text-muted">{member.email}</span>
            </li>
          ))}
          {data.boxMembers.length === 0 ? (
            <li className="px-4 py-3 text-sm text-muted">{copy.membersEmpty}</li>
          ) : null}
        </ul>
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.testsTitle}
        </h2>
        <ul className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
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
                    className="inline-flex h-11 items-center bg-navy px-3 text-xs font-medium text-white"
                  >
                    {copy.validateTest}
                  </button>
                </form>
              ) : (
                <span className="text-xs text-navy">{copy.testPassed}</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-display text-xs uppercase tracking-[0.14em] text-navy">
          {copy.slotsTitle}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {copy.slotsManagedIn}{" "}
          <Link
            href="/dashboard/coach/entrainement"
            className="text-navy underline-offset-2 hover:underline"
          >
            {copy.slotsTrainingLink}
          </Link>
          .
        </p>
        <ul className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {data.slots.map((slot) => (
            <li key={slot.id} className="px-4 py-3 text-sm">
              <p className="font-medium text-ink">{slot.title}</p>
              <p className="text-ink">
                {slot.startsAt.toLocaleString("fr-FR")} / coach {slot.coachName}
              </p>
              <p className="text-xs text-muted">
                {slot._count.reservations}/{slot.capacity} {copy.places}
              </p>
            </li>
          ))}
          {data.slots.length === 0 ? (
            <li className="px-4 py-3 text-sm text-muted">{copy.slotsEmpty}</li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
