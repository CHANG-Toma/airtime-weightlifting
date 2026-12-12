import { loginAsDemo } from "@/app/actions/auth";
import { espaceCopy } from "@/components/auth/copy";
import { isDemoLoginEnabled } from "@/lib/auth/demo";

const buttons = [
  {
    kind: "adherent" as const,
    label: espaceCopy.demoAdherent,
    hint: espaceCopy.demoAdherentHint,
    className:
      "inline-flex h-12 w-full flex-col items-center justify-center bg-navy px-5 font-display text-xs uppercase tracking-[0.14em] text-white transition-colors hover:bg-navy-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy",
    hintClassName:
      "mt-0.5 font-sans text-[0.7rem] normal-case tracking-normal text-white/70",
  },
  {
    kind: "coach" as const,
    label: espaceCopy.demoCoach,
    hint: espaceCopy.demoCoachHint,
    className:
      "inline-flex h-12 w-full flex-col items-center justify-center border border-navy bg-transparent px-5 font-display text-xs uppercase tracking-[0.14em] text-navy transition-colors hover:bg-navy hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy",
    hintClassName:
      "mt-0.5 font-sans text-[0.7rem] normal-case tracking-normal opacity-70",
  },
  {
    kind: "box" as const,
    label: espaceCopy.demoBox,
    hint: espaceCopy.demoBoxHint,
    className:
      "inline-flex h-12 w-full flex-col items-center justify-center border border-border bg-transparent px-5 font-display text-xs uppercase tracking-[0.14em] text-ink transition-colors hover:border-navy hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy",
    hintClassName:
      "mt-0.5 font-sans text-[0.7rem] normal-case tracking-normal text-muted",
  },
] as const;

/** Formulaires natifs : marche même si le JS client est bloqué (téléphone / LAN). */
export function DemoLoginButtons() {
  if (!isDemoLoginEnabled()) {
    return (
      <div className="animate-rise animate-rise-delay-2 mt-10 border-t border-border pt-8">
        <p className="text-sm leading-relaxed text-muted">
          {espaceCopy.demoDisabled}
        </p>
      </div>
    );
  }

  return (
    <div className="animate-rise animate-rise-delay-2 mt-10 flex flex-col gap-3 border-t border-border pt-8">
      <p className="font-display text-xs uppercase tracking-[0.14em] text-ink">
        {espaceCopy.demoTitle}
      </p>
      <p className="text-sm leading-relaxed text-muted">{espaceCopy.demoSupport}</p>

      {buttons.map((button) => (
        <form key={button.kind} action={loginAsDemo.bind(null, button.kind)}>
          <button type="submit" className={button.className}>
            <span>{button.label}</span>
            <span className={button.hintClassName}>{button.hint}</span>
          </button>
        </form>
      ))}
    </div>
  );
}
